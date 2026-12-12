import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Building2, ArrowRight } from "lucide-react";

export function Register() {
  const [form, setForm] = useState({
    company_name: "",
    contact_person: "",
    email: "",
    password: "",
    country: "IN",
    legal_address: "",
    postal_code: "",
    registration_number: "",
    tax_registration_details: "",
    website: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/company-onboarding");
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        setError(detail.map((issue: any) => {
          const field = Array.isArray(issue.loc) ? issue.loc.at(-1) : "input";
          return `${field}: ${issue.msg}`;
        }).join("; "));
      } else {
        setError(detail || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-2xl space-y-8 p-4 sm:p-0">
        <div className="text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-stripe-500 to-stripe-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-600 mt-1">Register your Indian SaaS business</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Input
                label="Company Name"
                value={form.company_name}
                onChange={(e) => handleChange("company_name", e.target.value)}
                minLength={2}
                maxLength={255}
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
            label="Business Email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => handleChange("password", e.target.value)}
            minLength={12}
            maxLength={64}
            required
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Input
                label="Country"
                value={form.country}
                onChange={(e) => handleChange("country", e.target.value)}
              minLength={2}
              maxLength={2}
              pattern="[A-Za-z]{2}"
              title="Enter a two-letter country code, such as IN"
              required
              />
            </div>
            <div>
              <Input
                label="Postal Code"
                value={form.postal_code}
                onChange={(e) => handleChange("postal_code", e.target.value)}
              />
            </div>
          </div>
          <Input
            label="Legal Address"
            value={form.legal_address}
            onChange={(e) => handleChange("legal_address", e.target.value)}
          />
          <Input
            label="Registration Number (optional)"
            value={form.registration_number}
            onChange={(e) => handleChange("registration_number", e.target.value)}
          />
          <Input
            label="Tax Registration Details (optional)"
            value={form.tax_registration_details}
            onChange={(e) => handleChange("tax_registration_details", e.target.value)}
          />
          <Input
            label="Website (optional)"
            value={form.website}
            onChange={(e) => handleChange("website", e.target.value)}
          />
          <Button type="submit" loading={loading} className="w-full">
            Create Account <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-stripe-600 hover:text-stripe-500 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
