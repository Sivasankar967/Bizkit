# BizKit

A business toolkit for Indian small business owners and freelancers. Create GST invoices and quotations, manage clients, track expenses, and share professional PDFs over WhatsApp — fully offline-first.

Built with **React Native + Expo (SDK 52)**, TypeScript, expo-router, expo-sqlite, Zustand, and NativeWind.

## Features

- **Dashboard** — revenue, pending, overdue, and expense stats with a 6-month revenue bar chart and recent invoices.
- **Invoices** — auto-numbered (`INV-001`...), GST line items, status tracking (paid / pending / overdue), search & filter, swipe-to-delete.
- **Quotations** — same flow with validity dates and accept/reject status; one-tap **convert to invoice** (and invoice → quotation).
- **Clients** — directory with per-client billing summary, call / WhatsApp / new-invoice quick actions.
- **Expenses** — month navigator, category pie chart, and itemised list.
- **PDF export & WhatsApp share** — clean, professional tax-invoice template (Pro feature).
- **Business profile** — logo, address, GSTIN and bank/UPI payment details printed on every document.
- **Free vs Pro** — Free tier limited to 5 invoices/month and 3 clients; PDF export & sharing are Pro-only.

## Tech notes / deviations from the original brief

- **PDF generation** uses `expo-print` (renders the HTML template to PDF) instead of `react-native-html-to-pdf`, which is a bare-RN module incompatible with the Expo managed workflow. The output is identical.
- **Payments** use a **manual UPI flow** (UPI QR + UPI ID + UTR entry) per the launch requirement, instead of the Razorpay SDK. An admin verifies the UTR and activates Pro in Supabase.
- **Charts** use `victory-native` (Skia-based) as specified.

## Getting started

```bash
npm install
npx expo start
```

Open in **Expo Go** (Android/iOS) or a development build. On first launch you'll be asked to set up your business profile.

> Note: PDF export, WhatsApp sharing, image picker, and SQLite all require a real device or simulator (not web).

## Configuration

Optional integrations are configured in `app.json` under `expo.extra`, or via `EXPO_PUBLIC_*` environment variables:

| Key | Env var | Purpose |
| --- | --- | --- |
| `adminUpiId` | `EXPO_PUBLIC_ADMIN_UPI_ID` | UPI ID that receives Pro payments |
| `adminUpiName` | `EXPO_PUBLIC_ADMIN_UPI_NAME` | Payee name shown on the QR |
| `supabaseUrl` | `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL (optional) |
| `supabaseAnonKey` | `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (optional) |

The app works fully offline without Supabase; it's only used to sync Pro activation across devices.

### Supabase tables (optional)

```sql
create table payment_requests (
  id bigint generated always as identity primary key,
  device_id text not null,
  plan text not null,
  amount numeric not null,
  utr text not null,
  status text not null default 'pending',
  created_at timestamptz default now()
);

create table subscriptions (
  id bigint generated always as identity primary key,
  device_id text unique not null,
  plan text,
  status text not null default 'pending',
  expires_at timestamptz,
  updated_at timestamptz default now()
);
```

**Manual activation:** when a customer submits a UTR, a row is added to `payment_requests`. After verifying the payment, the admin inserts/updates a `subscriptions` row for that `device_id` with `status = 'active'`. The app picks it up via **Check activation status** on the upgrade screen.

## Project structure

```
app/            expo-router screens (tabs, invoice, quotation, client, expense, settings, subscription)
components/     UI primitives (ui/) + InvoiceCard, ClientCard, ExpenseCard, ItemRow, PDFTemplate, ProBadge, charts/
db/             SQLite init + data-access modules
store/          Zustand stores
utils/          gstCalculator, formatCurrency, pdfGenerator
constants/      theme + payment config
types/          shared TypeScript types
```

## Conventions

- Currency: Indian Rupee (₹) with lakh/crore grouping.
- Dates: stored as ISO (`YYYY-MM-DD`), displayed as `DD/MM/YYYY`.
- GST options: 0 / 5 / 12 / 18 / 28 %. Units: pcs, hrs, kg, nos, units, months, days.
