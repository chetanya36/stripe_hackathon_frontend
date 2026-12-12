import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { ChevronLeft, History, Clock, FileText } from "lucide-react";
import { AuditEvent } from "../types";

export function AuditHistory() {
  const { id } = useParams();
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAuditHistory();
  }, [id]);

  const fetchAuditHistory = async () => {
    try {
      const res = await api.get(`/invoices/${id}/audit-history`);
      setEvents(res.data);
    } catch (err) {
      // Endpoint may not exist yet; show empty state
      console.log("Audit history endpoint not available yet");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-6">
          <History className="w-5 h-5 text-stripe-600" />
          <h2 className="text-xl font-bold text-gray-900">Audit Trail</h2>
        </div>

        <div className="space-y-4">
          {events.length > 0 ? (
            events.map((event) => (
              <div key={event.id} className="flex gap-3">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{event.event_type.replace(/_/g, " ")}</p>
                  <p className="text-xs text-gray-500">{event.entity_type} • {event.actor || "System"}</p>
                </div>
                <div className="flex-1 text-right">
                  <p className="text-sm text-gray-600">{event.new_state || "—"}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(event.created_at).toLocaleString()}
                  </p>
                </div>
                {event.details && (
                  <div className="flex-shrink-0">
                    <span title={event.details}><FileText className="w-4 h-4 text-gray-400 cursor-pointer hover:text-stripe-600" /></span>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No audit events recorded yet.</p>
            </div>
          )}
        </div>
      </Card>

      <div className="flex gap-3">
        <Link to={`/invoices/${id}`} className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
          Back to Invoice
        </Link>
      </div>
    </div>
  );
}
