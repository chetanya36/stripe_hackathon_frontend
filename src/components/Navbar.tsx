import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  LayoutDashboard,
  CreditCard,
  FileText,
  Users,
  LogOut,
  Menu,
  ShoppingCart,
  Building2,
  Settings,
} from "lucide-react";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/products", label: "Products", icon: ShoppingCart },
  { path: "/checkouts", label: "Checkout Links", icon: CreditCard },
  { path: "/customers", label: "Customers", icon: Users },
  { path: "/invoices", label: "Invoices", icon: FileText },
];

export function Navbar() {
  const { logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activePath = (path: string) => location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-stripe-500 to-stripe-600 rounded-lg flex items-center justify-center text-white font-bold">
              IG
            </div>
            <Link to="/" className="font-bold text-xl tracking-tight text-gray-900">
              InvoiceGuard AI
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-stripe-50 text-stripe-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  to="/company-onboarding"
                  className="text-sm text-gray-600 hover:text-stripe-600 transition-colors"
                >
                  <Building2 className="w-4 h-4 mr-1" /> Company
                </Link>
                <Link
                  to="/tax-settings"
                  className="text-sm text-gray-600 hover:text-stripe-600 transition-colors"
                >
                  <Settings className="w-4 h-4 mr-1" /> Tax
                </Link>
                <button
                  onClick={logout}
                  className="text-sm text-gray-600 hover:text-red-600 flex items-center gap-1 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              </div>
            )}
            <button
              className="-mr-2 md:hidden text-gray-600 hover:text-gray-900"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? "bg-stripe-50 text-stripe-600" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-4 border-t border-gray-100">
              <button
                onClick={logout}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-gray-600 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-5 h-5" /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
