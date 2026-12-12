import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Customer, CustomerTaxId } from "../types";
import { ChevronLeft } from "lucide-react";

export function CustomerDetail() {
  const { id } = useParams();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [taxIds, setTaxIds] = useState<CustomerTaxId[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [taxIdType, setTaxIdType] = useState("eu_vat");
  const [taxIdValue, setTaxIdValue] = useState("");
  const [taxIdError, setTaxIdError] = useState("");
  const [editForm, setEditForm] = useState({ company_name: "", country: "", billing_address: "" });
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      const [cRes, tRes] = await Promise.all([
        api.get(`/customers/${id}`),
        api.get(`/customers/${id}/tax-ids`),
      ]);
      setCustomer(cRes.data);
      setEditForm({ company_name: cRes.data.company_name, country: cRes.data.country, billing_address: cRes.data.billing_address || "" });
      setTaxIds(tRes.data);
    } catch (err) {
      console.error("Failed to fetch customer", err);
    } finally {
      setLoading(false);
    }
  };

  const saveCustomer = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveError("");
    try {
      const response = await api.patch(`/customers/${id}`, editForm);
      setCustomer(response.data);
      setEditing(false);
    } catch (err: any) {
      setSaveError(err.response?.data?.detail || "Could not save customer information.");
    }
  };

  const submitTaxId = async (event: React.FormEvent) => {
    event.preventDefault();
    setTaxIdError("");
    try {
      await api.post(`/customers/${id}/tax-ids`, { tax_id_type: taxIdType, tax_id_value: taxIdValue.trim() });
      setTaxIdValue("");
      await fetchCustomer();
    } catch (err: any) {
      setTaxIdError(err.response?.data?.detail || "Could not submit this tax ID.");
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }
  if (!customer) {
    return <div className="text-center py-10">Customer not found.</div>;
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
            <h1 className="text-2xl font-bold text-gray-900">{customer.company_name}</h1>
            <p className="text-gray-600">{customer.email}</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => setEditing((value) => !value)}>
            {editing ? "Cancel edit" : "Edit details"}
          </Button>
        </div>

        {editing && (
          <form onSubmit={saveCustomer} className="mb-6 space-y-3 rounded-lg border border-gray-200 p-4">
            <label className="block text-sm font-medium text-gray-700">Legal company name<input required value={editForm.company_name} onChange={(e) => setEditForm({ ...editForm, company_name: e.target.value })} className="mt-1 w-full rounded border border-gray-300 p-2" /></label>
            <label className="block text-sm font-medium text-gray-700">Country code<input required minLength={2} maxLength={2} value={editForm.country} onChange={(e) => setEditForm({ ...editForm, country: e.target.value.toUpperCase() })} className="mt-1 w-full rounded border border-gray-300 p-2" /></label>
            <label className="block text-sm font-medium text-gray-700">Billing address<textarea value={editForm.billing_address} onChange={(e) => setEditForm({ ...editForm, billing_address: e.target.value })} className="mt-1 w-full rounded border border-gray-300 p-2" /></label>
            {saveError && <p className="text-sm text-red-600">{saveError}</p>}
            <Button type="submit" size="sm">Save customer details</Button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-500 uppercase mb-1">Company</p>
            <p className="text-gray-900">{customer.company_name}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-500 uppercase mb-1">Email</p>
            <p className="text-gray-900">{customer.email}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-500 uppercase mb-1">Country</p>
            <p className="text-gray-900">{customer.country}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-500 uppercase mb-1">Address</p>
            <p className="text-gray-900">{customer.billing_address || "Not provided"}</p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Tax IDs</h2>
          <div className="overflow-hidden rounded-lg border border-gray-100">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-600">Type</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Value</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Last Validated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {taxIds.length > 0 ? (
                  taxIds.map((tid) => (
                    <tr key={tid.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">{tid.tax_id_type}</td>
                      <td className="px-4 py-3 font-mono text-gray-900">{tid.tax_id_value}</td>
                      <td className="px-4 py-3">
                        <Badge status={tid.validation_status} />
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {tid.last_validated_at || "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      No tax IDs submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <form onSubmit={submitTaxId} className="mt-4 rounded-lg border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900">Add or correct a tax ID</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select value={taxIdType} onChange={(e) => setTaxIdType(e.target.value)} className="rounded border border-gray-300 p-2 text-sm">
                <option value="eu_vat">EU VAT</option>
                <option value="gb_vat">UK VAT</option>
                <option value="in_gst">India GST</option>
              </select>
              <input required value={taxIdValue} onChange={(e) => setTaxIdValue(e.target.value)} placeholder="Tax registration number" className="rounded border border-gray-300 p-2 text-sm sm:col-span-2" />
            </div>
            {taxIdError && <p className="mt-2 text-sm text-red-600">{taxIdError}</p>}
            <Button type="submit" size="sm" className="mt-3">Submit tax ID for validation</Button>
            <p className="mt-2 text-xs text-gray-500">Submitted values stay pending or require manual review until Stripe provides a validation result.</p>
          </form>
        </div>
      </Card>
    </div>
  );
}
