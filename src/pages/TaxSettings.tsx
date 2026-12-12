import { useEffect, useState } from "react";
import api from "../api";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { ShieldCheck, Info } from "lucide-react";

export function TaxSettings() {
  const [form, setForm] = useState({
    tax_registration_details: "",
    country: "IN",
    tax_policy: "manual_review",
    require_buyer_tax_id: true,
    approved_invoice_wording: "",
    supported_buyer_countries: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/vendors/me").then(({ data }) => setForm({
      tax_registration_details: data.tax_registration_details || "",
      country: data.country || "IN",
      tax_policy: data.tax_policy || "manual_review",
      require_buyer_tax_id: data.require_buyer_tax_id ?? true,
      approved_invoice_wording: data.approved_invoice_wording || "",
      supported_buyer_countries: data.supported_buyer_countries || "",
    })).catch(() => setError("Could not load saved tax settings."));
  }, []);

  const handleChange = (key: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await api.put("/vendors/tax-settings", form);
      setSuccess("Tax settings saved successfully.");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to save tax settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tax Configuration</h1>
          <p className="text-gray-600">Configure your seller tax information</p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
        <div>
          <h3 className="text-sm font-medium text-blue-900">Important</h3>
          <p className="text-sm text-blue-700 mt-1">
            The system will not assume reverse-charge eligibility automatically. You must configure
            your tax policy and approved wording for each customer region.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" /> {success}
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Input
              label="Seller Country *"
              value={form.country}
              onChange={(e) => handleChange("country", e.target.value)}
              required
            />
          </div>
          <div>
            <Input
              label="Tax Registration Details (e.g., GSTIN)"
              value={form.tax_registration_details}
              onChange={(e) => handleChange("tax_registration_details", e.target.value)}
              placeholder="Enter your GST number or tax ID"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tax policy</label>
            <select value={form.tax_policy} onChange={(e) => handleChange("tax_policy", e.target.value)} className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg">
              <option value="manual_review">Require manual review</option>
              <option value="reverse_charge_configured">Vendor-configured reverse charge policy</option>
            </select>
          </div>
          <label className="flex items-center gap-3 text-sm text-gray-700">
            <input type="checkbox" checked={form.require_buyer_tax_id} onChange={(e) => handleChange("require_buyer_tax_id", e.target.checked)} />
            Require a buyer tax ID for invoice readiness
          </label>
          <Input label="Approved invoice wording" value={form.approved_invoice_wording} onChange={(e) => handleChange("approved_invoice_wording", e.target.value)} placeholder="Enter wording approved by your tax adviser" />
          <Input label="Supported buyer country codes" value={form.supported_buyer_countries} onChange={(e) => handleChange("supported_buyer_countries", e.target.value.toUpperCase())} placeholder="DE, FR, GB" />
          <p className="-mt-4 text-xs text-gray-500">Use ISO 3166-1 alpha-2 codes separated by commas. Countries not listed always require manual review.</p>
          <Button type="submit" loading={loading} className="w-full">
            Save Tax Settings
          </Button>
        </form>
      </Card>
    </div>
  );
}
