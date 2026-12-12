import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Invoice } from "../types";
import {
  ChevronLeft,
  Download,
  RefreshCw,
} from "lucide-react";

export function InvoiceDetail() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [issueError, setIssueError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const res = await api.get(`/invoices/${id}`);
      setInvoice(res.data);
    } catch (err) {
      console.error("Failed to fetch invoice", err);
    } finally {
      setLoading(false);
    }
  };

  const runCompliance = async () => {
    try {
      await api.post(`/compliance/evaluate/${id}`);
      await fetchInvoice();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Compliance evaluation failed.");
    }
  };

  const downloadPDF = () => {
    if (invoice?.pdf_url) {
      window.open(invoice.pdf_url, "_blank");
    } else if (invoice?.hosted_url) {
      window.open(invoice.hosted_url, "_blank");
    }
  };

  const issueInvoice = async () => {
    if (!invoice?.checkout_id) return;
    setIssueError("");
    setIssuing(true);
    try {
      await api.post(`/invoices/${invoice.checkout_id}/issue`, {});
      await fetchInvoice();
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setIssueError(typeof detail === "string" ? detail : detail?.message || "Invoice could not be issued.");
    } finally {
      setIssuing(false);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }
  if (!invoice) {
    return <div className="text-center py-10">Invoice not found.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
      </div>

      <Card>
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {invoice.invoice_number || `INV-${invoice.id}`}
            </h1>
            <p className="text-gray-600">Invoice for Customer #{invoice.customer_id}</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={downloadPDF}
              disabled={!invoice.pdf_url && !invoice.hosted_url}
            >
              <Download className="w-3 h-3 mr-1" /> Download PDF
            </Button>
            {invoice.hosted_url && (
              <a href={invoice.hosted_url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-stripe-600 hover:bg-stripe-50 transition-colors">
                View on Stripe
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase mb-2">Amount</p>
            <div className="text-2xl font-bold text-gray-900">
              {new Intl.NumberFormat(undefined, { style: "currency", currency: invoice.currency.toUpperCase() }).format(invoice.amount / 100)}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase mb-2">Stripe Status</p>
            <Badge status={invoice.stripe_status} variant="default" />
          </div>
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase mb-2">Compliance Status</p>
            <Badge status={invoice.compliance_status} />
          </div>
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase mb-2">Created</p>
            <p className="text-gray-900">{new Date(invoice.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="flex gap-3">
          {!invoice.stripe_invoice_id && invoice.compliance_status === "READY" && (
            <Button size="sm" loading={issuing} onClick={issueInvoice}>Issue through Stripe</Button>
          )}
          <Button
            size="sm"
            onClick={runCompliance}
            disabled={invoice.compliance_status === "READY"}
          >
            <RefreshCw className="w-3 h-3 mr-1" /> Re-run Compliance
          </Button>
          <Button
            size="sm"
            variant="ghost"
            asChild
          >
            <Link to={`/compliance/${invoice.id}`}>View Report</Link>
          </Button>
          <Button size="sm" variant="ghost" asChild>
            <Link to={`/ai-audit/${invoice.id}`}>AI Explanation</Link>
          </Button>
          <Button size="sm" variant="ghost" asChild>
            <Link to={`/audit-history/${invoice.id}`}>Audit Trail</Link>
          </Button>
        </div>
        {issueError && <p className="mt-3 text-sm text-red-600">{issueError}</p>}
      </Card>
    </div>
  );
}
