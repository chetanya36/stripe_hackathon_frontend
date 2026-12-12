import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Product, ProductCreate } from "../types";
import { Plus, Edit, DollarSign } from "lucide-react";

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductCreate>({
    name: "",
    description: "",
    amount: 0,
    currency: "usd",
    billing_interval: null,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products/");
      setProducts(res.data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key: string, value: string | null) => {
    setForm((prev) => ({ ...prev, [key]: key === "amount" ? Number(value) : value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        amount: Math.round(form.amount * 100), // convert to cents
      };
      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, payload);
      } else {
        await api.post("/products/", payload);
      }
      setSuccess(editingProductId ? "Product updated successfully." : "Product created successfully.");
      setOpen(false);
      setEditingProductId(null);
      setForm({ name: "", description: "", amount: 0, currency: "usd", billing_interval: null });
      await fetchProducts();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create product.");
    } finally {
      setLoading(false);
    }
  };

  const createCheckout = (productId: number) => {
    navigate(`/checkouts/create/${productId}`);
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products & Subscriptions</h1>
          <p className="text-gray-600">Manage your software products and pricing</p>
        </div>
        <Button onClick={() => setOpen(true)} className="bg-stripe-600 hover:bg-stripe-700">
          <Plus className="w-4 h-4 mr-2" /> Add Product
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {success}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-gray-100">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 font-medium text-gray-600">Product</th>
              <th className="px-4 py-3 font-medium text-gray-600">Price</th>
              <th className="px-4 py-3 font-medium text-gray-600">Billing</th>
              <th className="px-4 py-3 font-medium text-gray-600">Stripe Price ID</th>
              <th className="px-4 py-3 font-medium text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <div className="font-medium text-gray-900">{product.name}</div>
                  <div className="text-xs text-gray-500">{product.description || ""}</div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-medium text-gray-900">
                    {new Intl.NumberFormat(undefined, { style: "currency", currency: product.currency.toUpperCase() }).format(product.amount / 100)}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                    {product.billing_interval || "One-time"}
                  </span>
                </td>
                <td className="px-4 py-4 text-gray-500 text-xs truncate max-w-xs">
                  {product.stripe_price_id || "—"}
                </td>
                <td className="px-4 py-4 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => createCheckout(product.id)}
                  >
                    <DollarSign className="w-3 h-3 mr-1" /> Checkout
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingProductId(product.id);
                      setForm({
                        name: product.name,
                        description: product.description || "",
                        amount: product.amount / 100,
                        currency: product.currency,
                        billing_interval: product.billing_interval,
                      });
                      setOpen(true);
                    }}
                  >
                    <Edit className="w-3 h-3" />
                  </Button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  No products yet. Create your first product to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <CreateProductModal open={open} onClose={() => { setOpen(false); setEditingProductId(null); }} onSubmit={handleSubmit} form={form} onChange={handleChange} loading={loading} />
      )}
    </div>
  );
}

function CreateProductModal({
  open,
  onClose,
  onSubmit,
  form,
  onChange,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  form: any;
  onChange: (key: string, value: string | null) => void;
  loading: boolean;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 z-10">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Create Product</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Product Name"
            value={form.name}
            onChange={(e) => onChange("name", e.target.value)}
            required
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => onChange("description", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Input
                label="Amount"
                type="number"
                value={String(form.amount)}
                onChange={(e) => onChange("amount", e.target.value)}
                required
              />
            </div>
            <div>
              <select
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-stripe-500 outline-none"
                value={form.currency}
                onChange={(e) => onChange("currency", e.target.value)}
              >
                <option value="usd">USD</option>
                <option value="inr">INR</option>
                <option value="eur">EUR</option>
                <option value="gbp">GBP</option>
              </select>
            </div>
          </div>
          <select
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-stripe-500 outline-none"
            value={form.billing_interval || ""}
            onChange={(e) => onChange("billing_interval", e.target.value || null)}
          >
            <option value="">One-time</option>
            <option value="month">Monthly</option>
            <option value="year">Yearly</option>
          </select>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Create Product
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
