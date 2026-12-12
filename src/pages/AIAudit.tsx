import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { ChevronLeft, Bot, Copy } from "lucide-react";

export function AIAudit() {
  const { id } = useParams();
  const [explanation, setExplanation] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAIExplanation();
  }, [id]);

  const fetchAIExplanation = async () => {
    try {
      // Try to get compliance report first for context
      const res = await api.get(`/compliance/reports/${id}`);
      const report = res.data;

      // Generate AI explanation based on report
      const explanation = generateExplanation(report);
      setExplanation(explanation);
    } catch (err) {
      console.error("Failed to fetch AI explanation", err);
      setExplanation("Unable to generate AI explanation at this time.");
    } finally {
      setLoading(false);
    }
  };

  const generateExplanation = (report: any): string => {
    const parseList = (value: string | unknown[] | null) => {
      if (!value) return [];
      if (Array.isArray(value)) return value;
      try { return JSON.parse(value); } catch { return []; }
    };
    const failures = parseList(report.failures);
    const warnings = parseList(report.warnings);
    const status = report.overall_status;

    if (status === "READY") {
      return `✅ Your invoice is compliant! All configured mandatory checks have passed. The invoice is ready to be issued through Stripe Invoicing.`;
    }

    let explanation = `Based on the compliance engine results:\n\n`;
    explanation += `**Overall Status:** ${status}\n\n`;

    if (failures.length > 0) {
      explanation += `**Issues found:**\n`;
      failures.forEach((f: string, i: number) => {
        explanation += `${i + 1}. ${f}\n`;
      });
      explanation += `\n`;
    }

    if (warnings.length > 0) {
      explanation += `**Warnings:**\n`;
      warnings.forEach((w: string, i: number) => {
        explanation += `${i + 1}. ${w}\n`;
      });
      explanation += `\n`;
    }

    explanation += `**Recommended actions:**\n`;
    if (failures.includes("Missing seller legal company name")) {
      explanation += "• Add your company's legal name in Company Settings.\n";
    }
    if (failures.includes("Missing seller registered address")) {
      explanation += "• Add your registered business address.\n";
    }
    if (failures.includes("Missing buyer legal company name")) {
      explanation += "• Collect the buyer's legal company name during checkout.\n";
    }
    if (failures.includes("Missing buyer billing address")) {
      explanation += "• Collect the buyer's billing address.\n";
    }
    if (failures.includes("Buyer tax ID is missing")) {
      explanation += "• Request the buyer's VAT/tax registration number.\n";
    }
    if (failures.includes("Buyer tax ID is invalid")) {
      explanation += "• Ask the buyer to verify their tax ID. Do not assume reverse-charge eligibility.\n";
    }
    if (failures.includes("Missing reverse-charge wording")) {
      explanation += "• Add the configured reverse-charge wording to the invoice footer.\n";
    }

    explanation += `\n⚠️ This AI explanation is based on deterministic compliance rules and does not constitute legal tax advice.`;

    return explanation;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(explanation);
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
      </div>

      <Card className="border-stripe-100 bg-stripe-50">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-stripe-100 rounded-lg flex items-center justify-center text-stripe-600">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">AI Invoice Auditor</h2>
            <p className="text-sm text-gray-600">Compliance explanation and recommendations</p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 p-6 min-h-[200px]">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{explanation}</p>
        </div>

        <div className="flex gap-3 mt-6">
          <Button size="sm" onClick={copyToClipboard}>
            <Copy className="w-3 h-3 mr-1" /> Copy Explanation
          </Button>
          <Link to={`/compliance/${id}`} className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
            View Full Report
          </Link>
        </div>

        <div className="mt-6 p-3 bg-gray-50 rounded border border-gray-100">
          <p className="text-xs text-gray-500">
            ⚠️ The AI Invoice Auditor explains compliance results using available source data.
            It does not independently determine tax eligibility, mark invalid IDs as valid,
            or override compliance decisions. All decisions remain controlled by deterministic
            rules and human review.
          </p>
        </div>
      </Card>
    </div>
  );
}
