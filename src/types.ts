export interface Vendor {
  id: number;
  company_name: string;
  contact_person?: string;
  email: string;
  country: string;
  legal_address?: string;
  postal_code?: string;
  registration_number?: string;
  tax_registration_details?: string;
  website?: string;
  is_active: boolean;
  created_at: string;
}

export interface VendorCreate {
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
}

export interface VendorUpdate {
  company_name?: string;
  contact_person?: string;
  legal_address?: string;
  postal_code?: string;
  registration_number?: string;
  tax_registration_details?: string;
  website?: string;
  is_active?: boolean;
}

export interface Product {
  id: number;
  vendor_id: number;
  name: string;
  description?: string;
  stripe_product_id?: string;
  stripe_price_id?: string;
  amount: number;
  currency: string;
  billing_interval?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ProductCreate {
  name: string;
  description?: string;
  amount: number;
  currency?: string;
  billing_interval?: string | null;
}

export interface Customer {
  id: number;
  vendor_id: number;
  stripe_customer_id?: string | null;
  company_name: string;
  email: string;
  country: string;
  billing_address?: string | null;
  validation_status?: string | null;
  created_at: string;
}

export interface CustomerTaxId {
  id: number;
  customer_id: number;
  tax_id_type: string;
  tax_id_value: string;
  validation_status: string;
  validation_source?: string | null;
  last_validated_at?: string | null;
  validation_details?: string | null;
}

export interface Checkout {
  id: number;
  vendor_id: number;
  customer_id?: number | null;
  product_id?: number | null;
  stripe_session_id: string;
  checkout_url?: string | null;
  payment_status: string;
  amount: number;
  currency: string;
  created_at: string;
}

export interface Invoice {
  id: number;
  vendor_id: number;
  customer_id: number;
  checkout_id?: number | null;
  stripe_invoice_id?: string | null;
  invoice_number?: string | null;
  amount: number;
  currency: string;
  stripe_status: string;
  compliance_status: string;
  pdf_url?: string | null;
  hosted_url?: string | null;
  created_at: string;
}

export interface ComplianceReport {
  id: number;
  invoice_id: number;
  overall_status: string;
  checks?: string | null;
  warnings?: string | null;
  failures?: string | null;
  rule_version?: string | null;
  evaluated_at?: string | null;
}

export interface AuditEvent {
  id: number;
  vendor_id: number;
  entity_type: string;
  entity_id?: string | null;
  event_type: string;
  actor?: string | null;
  previous_state?: string | null;
  new_state?: string | null;
  details?: string | null;
  invoice_id?: number | null;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface User {
  id: number;
  vendor_id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface DashboardStats {
  total_customers: number;
  total_invoices: number;
  ready_invoices: number;
  review_invoices: number;
  blocked_invoices: number;
  recent_payments: number;
}

export interface ComplianceCheckResult {
  overall_status: "READY" | "NEEDS_REVIEW" | "BLOCKED";
  checks: Array<{ name: string; passed: boolean }>;
  failures: string[];
  warnings: string[];
  rule_version: string;
}
