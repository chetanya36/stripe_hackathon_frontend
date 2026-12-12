import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { ChevronLeft, ShieldAlert, RefreshCw, AlertTriangle, CheckCircle2, AlertCircle } from "lucide-react";

export function ComplianceReport() {
  const { id } = useParams();
  const [report, setReport] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const res = await api.get(`/compliance/reports/${id}`);
      setReport(res.data);
    } catch (err) {
      console.error("Failed to fetch compliance report", err);
    } finally {
      setLoading(false);
    }
  };

  const runCompliance = async () => {
    try {
      await api.post(`/compliance/re-evaluate/${id}`);
      await fetchReport();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Re-evaluation failed.");
    }
  };

  const submitReview = async (decision: "approve" | "reject") => {
    setReviewError("");
    try {
      await api.post(`/invoices/${id}/review`, { decision, rationale: reviewNote });
      setReport((previous: any) => ({
        ...previous,
        overall_status: decision === "approve" ? "READY" : "BLOCKED",
      }));
      setReviewNote("");
    } catch (err: any) {
      setReviewError(err.response?.data?.detail || "Could not save review decision.");
    }
  };

  const parseJSON = (str: string | unknown[] | null) => {
    if (!str) return [];
    if (Array.isArray(str)) return str;
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }
  if (!report) {
    return <div className="text-center py-10">No compliance report found.</div>;
  }

  const checks = parseJSON(report.checks);
  const failures = parseJSON(report.failures);
  const warnings = parseJSON(report.warnings);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
      </div>

      <Card>
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Compliance Report</h1>
            <p className="text-gray-600">
              Invoice #{report.invoice_id} &bull; Evaluated{" "}
              {report.evaluated_at ? new Date(report.evaluated_at).toLocaleString() : ""}
            </p>
          </div>
          <Badge
            status={
              report.overall_status === "READY"
                ? "READY"
                : report.overall_status === "NEEDS_REVIEW"
                  ? "NEEDS_REVIEW"
                  : "BLOCKED"
            }
          />
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Overall Status</h3>
          <div className={`p-4 rounded-lg ${
            report.overall_status === "READY"
              ? "bg-emerald-50 border border-emerald-100"
              : report.overall_status === "NEEDS_REVIEW"
                ? "bg-yellow-50 border border-yellow-100"
                : "bg-red-50 border border-red-100"
          }`}>
            <div className="flex items-center gap-3">
              {report.overall_status === "READY" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : report.overall_status === "NEEDS_REVIEW" ? (
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-red-600" />
              )}
              <span className={`text-lg font-bold ${
                report.overall_status === "READY"
                  ? "text-emerald-700"
                  : report.overall_status === "NEEDS_REVIEW"
                    ? "text-yellow-700"
                    : "text-red-700"
              }`}>
                {report.overall_status}
              </span>
            </div>
          </div>
        </div>

        <Button onClick={runCompliance} size="sm">
          <RefreshCw className="w-3 h-3 mr-1" /> Re-run Compliance
        </Button>

        {report.overall_status === "NEEDS_REVIEW" && (
          <div className="mt-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <h3 className="font-semibold text-gray-900">Manual review</h3>
            <p className="mt-1 text-sm text-gray-600">Record a reviewer decision for unresolved items that require human judgment.</p>
            <textarea
              value={reviewNote}
              onChange={(event) => setReviewNote(event.target.value)}
              minLength={5}
              maxLength={1000}
              placeholder="Explain the review decision (required)"
              className="mt-3 w-full rounded border border-gray-300 bg-white p-3 text-sm"
            />
            {reviewError && <p className="mt-2 text-sm text-red-700">{reviewError}</p>}
            <div className="mt-3 flex gap-2">
              <Button size="sm" disabled={reviewNote.trim().length < 5} onClick={() => submitReview("approve")}>Approve for issuance</Button>
              <Button size="sm" variant="danger" disabled={reviewNote.trim().length < 5} onClick={() => submitReview("reject")}>Reject</Button>
            </div>
          </div>
        )}

        {checks.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Checks Performed</h3>
            <div className="space-y-2">
              {checks.map((check: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded"
                >
                  <span className="text-sm text-gray-600 capitalize">{check.name.replace(/_/g, " ")}</span>
                  <span className={`text-xs font-medium ${
                    check.passed ? "text-emerald-600" : "text-red-600"
                  }`}>
                    {check.passed ? "Passed" : "Failed"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {failures.length > 0 && (
          <div className="mt-6 border-l-4 border-red-500 bg-red-50 p-4">
            <h3 className="text-sm font-semibold text-red-900 mb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> Failed Checks
            </h3>
            <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
              {failures.map((f: string, idx: number) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mt-6 border-l-4 border-yellow-500 bg-yellow-50 p-4">
            <h3 className="text-sm font-semibold text-yellow-900 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Warnings
            </h3>
            <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
              {warnings.map((w: string, idx: number) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <div className="flex gap-3">
        <Link to={`/invoices/${id}`} className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
          Back to Invoice
        </Link>
        <Link to={`/ai-audit/${id}`} className="px-4 py-2 bg-stripe-600 text-white rounded-lg text-sm font-medium hover:bg-stripe-700">
          AI Explanation
        </Link>
      </div>
    </div>
  );
}
