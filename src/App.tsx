import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Auth pages
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";

// Setup pages
import { CompanyOnboarding } from "./pages/CompanyOnboarding";
import { TaxSettings } from "./pages/TaxSettings";

// Dashboard
import { Dashboard } from "./pages/Dashboard";

// Products
import { Products } from "./pages/Products";

// Checkouts
import { Checkouts, CheckoutCreate, CheckoutDetail } from "./pages/Checkouts";

// Customers
import { Customers } from "./pages/Customers";
import { CustomerDetail } from "./pages/CustomerDetail";

// Invoices
import { Invoices } from "./pages/Invoices";
import { InvoiceDetail } from "./pages/InvoiceDetail";

// Compliance
import { ComplianceReport } from "./pages/ComplianceReport";

// AI Audit
import { AIAudit } from "./pages/AIAudit";

// Audit History
import { AuditHistory } from "./pages/AuditHistory";

function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <Navigate to="/login" replace />;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/checkout/success" element={<CheckoutResult success />} />
          <Route path="/checkout/cancel" element={<CheckoutResult success={false} />} />
          <Route path="/" element={<RequireAuth />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/company-onboarding" element={<CompanyOnboarding />} />
            <Route path="/tax-settings" element={<TaxSettings />} />
            <Route path="/products" element={<Products />} />
            <Route path="/checkouts" element={<Checkouts />} />
            <Route path="/checkouts/create/:productId" element={<CheckoutCreate />} />
            <Route path="/checkouts/:sessionId" element={<CheckoutDetail />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerDetail />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="/compliance/:id" element={<ComplianceReport />} />
            <Route path="/ai-audit/:id" element={<AIAudit />} />
            <Route path="/audit-history/:id" element={<AuditHistory />} />
          </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

function CheckoutResult({ success }: { success: boolean }) {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <section className="max-w-md rounded-xl bg-white p-8 shadow text-center">
        <h1 className="text-2xl font-semibold">{success ? "Payment received" : "Checkout canceled"}</h1>
        <p className="mt-3 text-gray-600">{success ? "Thank you. Your payment is being confirmed." : "No payment was completed. You can return to the checkout link to try again."}</p>
      </section>
    </main>
  );
}
