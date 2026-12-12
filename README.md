# InvoiceGuard AI — Frontend

React + TypeScript + Tailwind CSS frontend for the InvoiceGuard AI hackathon project.

## Project structure

```
frontend/
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.ts
├── tsconfig.json
├── .env.example
└── src/
    ├── main.tsx              # Entry point
    ├── App.tsx               # Router configuration
    ├── index.css             # Tailwind + custom styles
    ├── types.ts              # TypeScript interfaces
    ├── api.ts                # Axios instance with auth interceptor
    ├── contexts/
    │   └── AuthContext.tsx   # Auth state + login/register/logout
    ├── components/
    │   ├── Button.tsx        # Reusable button
    │   ├── Input.tsx         # Reusable input with label/error
    │   ├── Card.tsx          # Card container
    │   ├── Badge.tsx         # Status badge with color mapping
    │   ├── Navbar.tsx        # Top navigation
    │   ├── Layout.tsx        # Page layout wrapper
    │   └── ProtectedRoute.tsx# Auth guard
    └── pages/
        ├── Login.tsx
        ├── Register.tsx
        ├── CompanyOnboarding.tsx
        ├── TaxSettings.tsx
        ├── Dashboard.tsx
        ├── Products.tsx
        ├── Checkouts.tsx     # List + Create + Detail
        ├── Customers.tsx
        ├── CustomerDetail.tsx
        ├── Invoices.tsx
        ├── InvoiceDetail.tsx
        ├── ComplianceReport.tsx
        ├── AIAudit.tsx
        └── AuditHistory.tsx
```

## Pages (mapped to PRD screens)

| Screen | Route | Component |
|--------|-------|-----------|
| Login | `/login` | Login.tsx |
| Registration | `/register` | Register.tsx |
| Company onboarding | `/company-onboarding` | CompanyOnboarding.tsx |
| Tax configuration | `/tax-settings` | TaxSettings.tsx |
| Dashboard | `/dashboard` | Dashboard.tsx |
| Product management | `/products` | Products.tsx |
| Checkout links | `/checkouts` | Checkouts.tsx |
| Create checkout | `/checkouts/create/:productId` | CheckoutCreate.tsx |
| Customer list | `/customers` | Customers.tsx |
| Customer detail | `/customers/:id` | CustomerDetail.tsx |
| Invoice list | `/invoices` | Invoices.tsx |
| Invoice detail | `/invoices/:id` | InvoiceDetail.tsx |
| Compliance report | `/compliance/:id` | ComplianceReport.tsx |
| AI audit | `/ai-audit/:id` | AIAudit.tsx |
| Audit history | `/audit-history/:id` | AuditHistory.tsx |

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy env template:
   ```bash
   cp .env.example .env
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Open: http://localhost:3000

The frontend proxies `/api` requests to `http://localhost:8000` (the backend) via Vite config.

## Build for production

```bash
npm run build
```

## Key design decisions

- **Auth**: JWT stored in localStorage, attached to every API request via Axios interceptor. 401 responses auto-clear token and redirect to login.
- **API client**: Centralized Axios instance in `src/api.ts` with base URL from `VITE_API_BASE_URL` (defaults to `/api` for local dev proxy).
- **Status badges**: Color-coded based on compliance status (READY=emerald, NEEDS_REVIEW=yellow, BLOCKED=red) matching the backend engine.
- **Protected routes**: All app routes require authentication via `ProtectedRoute` component.

## Backend dependency

This frontend requires the InvoiceGuard AI backend running at `http://localhost:8000` (local) or your Vercel deployment URL (production).