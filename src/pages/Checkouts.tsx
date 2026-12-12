import { useState, useEffect } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Checkout } from "../types";
import {
  CreditCard,
  Plus,
  Copy,
  Link as LinkIcon,
} from "lucide-react";

export function Checkouts() {
  const [checkouts, setCheckouts] = useState<Checkout[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCheckouts();
  }, []);

  const fetchCheckouts = async () => {
    try {
      const res = await api.get("/checkouts/");
      setCheckouts(res.data);
    } catch (err) {
      console.error("Failed to fetch checkouts", err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Checkout Links</h1>
          <p className="text-gray-600">Share payment links with your international customers</p>
        </div>
        <Button onClick={() => navigate("/products")}>
          <Plus className="w-4 h-4 mr-2" /> Select Product
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-100">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-600">Session</th>
              <th className="px-4 py-3 font-medium text-gray-600">Amount</th>
              <th className="px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="px-4 py-3 font-medium text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {checkouts.map((checkout) => (
              <tr key={checkout.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <div className="font-medium text-gray-900 truncate max-w-xs">
                    {checkout.stripe_session_id}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-medium text-gray-900">
                    {new Intl.NumberFormat(undefined, { style: "currency", currency: checkout.currency.toUpperCase() }).format(checkout.amount / 100)}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    checkout.payment_status === "paid"
                      ? "bg-emerald-100 text-emerald-700"
                      : checkout.payment_status === "failed"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-600"
                  }`}>
                    {checkout.payment_status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(checkout.checkout_url || checkout.stripe_session_id)}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      asChild
                      className="text-xs px-3 py-2"
                    >
                      <Link to={`/checkouts/${checkout.id}`}>View</Link>
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {checkouts.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <CreditCard className="w-8 h-8 text-gray-300 mx-auto" />
                    <p>No checkout links yet.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CheckoutCreate() {
  const { productId } = useParams() as { productId: string };
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionUrl, setSessionUrl] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/checkouts/", {
        product_id: parseInt(productId),
        customer_email: email,
      });
      setSessionUrl(res.data.checkout_url);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (typeof detail === "string") {
        setError(detail);
      } else if (detail && typeof detail === "object") {
        const missing = Array.isArray(detail.missing_fields)
          ? ` Missing: ${detail.missing_fields.join(", ")}.`
          : "";
        setError(`${detail.message || "Failed to create checkout session."}${missing}`);
      } else {
        setError("Failed to create checkout session. Please check the product and company settings.");
      }
    } finally {
      setLoading(false);
    }
  };

  const openCheckout = () => {
    if (sessionUrl) {
      window.location.href = sessionUrl;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Checkout Link</h1>
          <p className="text-gray-600">Generate a payment link for your customer</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Input
              label="Customer Email *"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="buyer@example.com"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Your customer will enter their business details and tax ID on Stripe Checkout.
            </p>
          </div>
          <Button type="submit" loading={loading} className="w-full">
            Create Checkout Session
          </Button>
        </form>
      </Card>

      {sessionUrl && (
        <Card className="border-stripe-200 bg-stripe-50">
          <h3 className="text-sm font-semibold text-stripe-700 mb-3 flex items-center gap-2">
            <LinkIcon className="w-4 h-4" /> Checkout Session Created
          </h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={sessionUrl}
                readOnly
                className="flex-1 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-mono"
              />
              <Button size="sm" onClick={() => navigator.clipboard.writeText(sessionUrl)}>
                <Copy className="w-3 h-3" />
              </Button>
            </div>
            <Button onClick={openCheckout} className="w-full bg-stripe-600 hover:bg-stripe-700">
              Open Checkout Page
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

export function CheckoutDetail() {
  const { sessionId } = useParams();
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [loading, setLoading] = useState(true);
  const [issueError, setIssueError] = useState("");
  const [issuing, setIssuing] = useState(false);

  useEffect(() => {
    api.get(`/checkouts/${sessionId}`)
      .then((res) => setCheckout(res.data))
      .catch(() => setCheckout(null))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!checkout) return <div className="text-center py-10">Checkout not found.</div>;

  const issueInvoice = async () => {
    setIssueError("");
    setIssuing(true);
    try {
      const result = await api.post(`/invoices/${checkout.id}/issue`, {});
      window.location.href = `/invoices/${result.data.id}`;
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (typeof detail === "object" && detail.invoice_id) {
        window.location.href = `/invoices/${detail.invoice_id}`;
      } else setIssueError(typeof detail === "string" ? detail : "Invoice could not be issued.");
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Checkout Details</h1>
      <Card>
        <p className="text-sm text-gray-600">Payment status: <strong>{checkout.payment_status}</strong></p>
        <p className="mt-2">{new Intl.NumberFormat(undefined, { style: "currency", currency: checkout.currency.toUpperCase() }).format(checkout.amount / 100)}</p>
        {checkout.checkout_url && <a className="mt-4 inline-block text-stripe-600" href={checkout.checkout_url} target="_blank" rel="noreferrer">Open Stripe Checkout</a>}
        {checkout.payment_status === "paid" && <div className="mt-4"><Button onClick={issueInvoice} loading={issuing}>Check compliance and issue invoice</Button></div>}
        {issueError && <p className="mt-3 text-sm text-red-600">{issueError}</p>}
      </Card>
    </div>
  );
}
