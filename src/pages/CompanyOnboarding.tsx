import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export function CompanyOnboarding() {
  const [form, setForm] = useState({
    company_name: "",
    contact_person: "",
    legal_address: "",
    postal_code: "",
    registration_number: "",
    tax_registration_details: "",
    website: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { vendor, fetchVendor } = useAuth();

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await api.put("/vendors/me", form);
      setSuccess("Company details saved successfully.");
      await fetchVendor();
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Failed to save company details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Company Onboarding</h1>
          <p className="text-gray-600">Set up your business profile</p>
        </div>
        {vendor && (
          <Link to="/dashboard" className="text-sm text-gray-600 hover:text-stripe-600">
            Skip for now →
          </Link>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4" /> {success}
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Input
                label="Legal Company Name *"
                value={form.company_name}
                onChange={(e) => handleChange("company_name", e.target.value)}
                required
              />
            </div>
            <div>
              <Input
                label="Contact Person"
                value={form.contact_person}
                onChange={(e) => handleChange("contact_person", e.target.value)}
              />
            </div>
          </div>
          <Input
            label="Registered Address *"
            value={form.legal_address}
            onChange={(e) => handleChange("legal_address", e.target.value)}
            required
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Input
                label="Postal Code"
                value={form.postal_code}
                onChange={(e) => handleChange("postal_code", e.target.value)}
              />
            </div>
            <div>
              <Input
                label="Business Registration Number (optional)"
                value={form.registration_number}
                onChange={(e) => handleChange("registration_number", e.target.value)}
              />
            </div>
          </div>
          <Input
            label="Tax Registration Details (e.g., GST number) *"
            value={form.tax_registration_details}
            onChange={(e) => handleChange("tax_registration_details", e.target.value)}
            required
          />
          <Input
            label="Company Website (optional)"
            value={form.website}
            onChange={(e) => handleChange("website", e.target.value)}
          />
          <Button type="submit" loading={loading} className="w-full">
            Save Company Details <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>
      </Card>

      <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-900 mb-2">Why this matters</h3>
        <p className="text-sm text-gray-600">
          Your company details will appear on every invoice and are used for compliance checks
          when issuing invoices to international customers.
        </p>
      </div>
    </div>
  );
}
