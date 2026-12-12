import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Invoice } from "../types";
import { Plus } from "lucide-react";

export function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await api.get("/invoices/");
      setInvoices(res.data);
    } catch (err) {
      console.error("Failed to fetch invoices", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = invoices.filter((inv) => {
    if (filter === "all") return true;
    return inv.compliance_status === filter || inv.stripe_status === filter;
  });

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-600">View and manage your generated invoices</p>
        </div>
        <Button
          asChild
          variant="primary"
        >
          <Link to="/checkouts">
            <Plus className="w-4 h-4 mr-2" /> New Invoice
          </Link>
        </Button>
      </div>

      <div className="flex gap-3 mb-4">
        <Button variant="ghost" size="sm" onClick={() => setFilter("all")}>
          All
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setFilter("READY")}>
          Ready
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setFilter("NEEDS_REVIEW")}>
          Needs Review
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setFilter("BLOCKED")}>
          Blocked
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-100">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-600">Invoice #</th>
              <th className="px-4 py-3 font-medium text-gray-600">Customer</th>
              <th className="px-4 py-3 font-medium text-gray-600">Amount</th>
              <th className="px-4 py-3 font-medium text-gray-600">Compliance</th>
              <th className="px-4 py-3 font-medium text-gray-600">Stripe Status</th>
              <th className="px-4 py-3 font-medium text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <div className="font-medium text-gray-900">
                    {inv.invoice_number || `INV-${inv.id}`}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Link to={`/invoices/${inv.id}`} className="text-gray-900 hover:text-stripe-600">
                    Customer #{inv.customer_id}
                  </Link>
                </td>
                <td className="px-4 py-4">
                  <div className="font-medium text-gray-900">
                    {new Intl.NumberFormat(undefined, { style: "currency", currency: inv.currency.toUpperCase() }).format(inv.amount / 100)}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Badge status={inv.compliance_status} />
                </td>
                <td className="px-4 py-4">
                  <Badge status={inv.stripe_status} variant="default" />
                </td>
                <td className="px-4 py-4 text-right">
                  <Link to={`/invoices/${inv.id}`} className="text-sm text-stripe-600 hover:text-stripe-500 font-medium">
                    View →
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No invoices found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
