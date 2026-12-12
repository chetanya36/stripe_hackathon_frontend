import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import {
  DollarSign,
  Users,
  FileText,
  AlertCircle,
  Clock,
  TrendingUp,
  Plus,
} from "lucide-react";

interface DashboardStats {
  total_customers: number;
  total_invoices: number;
  ready_invoices: number;
  review_invoices: number;
  blocked_invoices: number;
  recent_payments: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    total_customers: 0,
    total_invoices: 0,
    ready_invoices: 0,
    review_invoices: 0,
    blocked_invoices: 0,
    recent_payments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [invoiceRes, customerRes, checkoutRes] = await Promise.all([
          api.get("/invoices/"),
          api.get("/customers/"),
          api.get("/checkouts/"),
        ]);
        const invoices = invoiceRes.data;
        const checkouts = checkoutRes.data;
        setStats({
          total_customers: customerRes.data.length,
          total_invoices: invoices.length,
          ready_invoices: invoices.filter((i: any) => i.compliance_status === "READY").length,
          review_invoices: invoices.filter((i: any) => i.compliance_status === "NEEDS_REVIEW").length,
          blocked_invoices: invoices.filter((i: any) => i.compliance_status === "BLOCKED").length,
          recent_payments: checkouts.filter((checkout: any) => checkout.payment_status === "paid").length,
        });
      } catch (err) {
        console.error("Failed to fetch stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: "Total Customers", value: stats.total_customers, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Total Invoices", value: stats.total_invoices, icon: FileText, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Ready", value: stats.ready_invoices, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Needs Review", value: stats.review_invoices, icon: AlertCircle, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Blocked", value: stats.blocked_invoices, icon: Clock, color: "text-red-600", bg: "bg-red-50" },
    { label: "Paid", value: stats.recent_payments, icon: DollarSign, color: "text-stripe-600", bg: "bg-stripe-50" },
  ];

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your invoicing and compliance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bg} ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <QuickAction to="/products" icon={<Plus className="w-4 h-4" />}>Create Product</QuickAction>
            <QuickAction to="/checkouts" icon={<DollarSign className="w-4 h-4" />}>Create Checkout Link</QuickAction>
            <QuickAction to="/customers" icon={<Users className="w-4 h-4" />}>View Customers</QuickAction>
            <QuickAction to="/invoices" icon={<FileText className="w-4 h-4" />}>View Invoices</QuickAction>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Compliance Overview</h2>
          <div className="space-y-4">
            <ComplianceRow label="Ready to Issue" value={stats.ready_invoices} />
            <ComplianceRow label="Needs Review" value={stats.review_invoices} />
            <ComplianceRow label="Blocked" value={stats.blocked_invoices} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function QuickAction({ to, icon, children }: { to: string; icon: JSX.Element; children: string }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      className="flex items-center justify-between w-full px-4 py-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-gray-700 font-medium">{children}</span>
      </div>
      <span className="text-gray-400 text-sm">→</span>
    </button>
  );
}

function ComplianceRow({ label, value }: { label: string; value: number }) {
  const status = value === 0 ? "READY" : value > 0 ? "NEEDS_REVIEW" : "BLOCKED";
  return (
    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
      <span className="text-sm text-gray-600">{label}</span>
      <Badge status={status} />
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  );
}
