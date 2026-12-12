import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "../api";
import { User, Vendor, Token } from "../types";

interface AuthContextType {
  user: User | null;
  vendor: Vendor | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    company_name: string;
    contact_person?: string;
    email: string;
    password: string;
    country: string;
    legal_address?: string;
    postal_code?: string;
    registration_number?: string;
    tax_registration_details?: string;
    website?: string;
  }) => Promise<void>;
  logout: () => void;
  fetchVendor: () => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("invoiceguard_token");
    const savedUser = localStorage.getItem("invoiceguard_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    const res = await api.post<Token>("/auth/login", formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    const { access_token } = res.data;
    setToken(access_token);
    localStorage.setItem("invoiceguard_token", access_token);

    // Fetch current user/vendor
    const meRes = await api.get<Vendor>("/auth/me");
    setVendor(meRes.data);
    const userObj: User = {
      id: meRes.data.id,
      vendor_id: meRes.data.id,
      name: meRes.data.contact_person || meRes.data.company_name,
      email: meRes.data.email,
      role: "vendor_admin",
      is_active: meRes.data.is_active,
      created_at: meRes.data.created_at,
    };
    setUser(userObj);
    localStorage.setItem("invoiceguard_user", JSON.stringify(userObj));
  };

  const register = async (data: {
    company_name: string;
    contact_person?: string;
    email: string;
    password: string;
    country: string;
    legal_address?: string;
    postal_code?: string;
    registration_number?: string;
    tax_registration_details?: string;
    website?: string;
  }) => {
    const res = await api.post<Vendor>("/auth/register", data);
    setVendor(res.data);
    const userObj: User = {
      id: res.data.id,
      vendor_id: res.data.id,
      name: res.data.contact_person || res.data.company_name,
      email: res.data.email,
      role: "vendor_admin",
      is_active: res.data.is_active,
      created_at: res.data.created_at,
    };
    setUser(userObj);
    localStorage.setItem("invoiceguard_user", JSON.stringify(userObj));
  };

  const fetchVendor = async () => {
    const res = await api.get<Vendor>("/vendors/me");
    setVendor(res.data);
  };

  const logout = () => {
    setUser(null);
    setVendor(null);
    setToken(null);
    localStorage.removeItem("invoiceguard_token");
    localStorage.removeItem("invoiceguard_user");
    window.location.href = "/login";
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ user, vendor, token, login, register, logout, fetchVendor, isLoading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};