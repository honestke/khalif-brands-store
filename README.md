# Khalif Brands

Premium Kenyan commerce storefront for branded merchandise, sportswear and accessories.

## Architecture

- **Next.js App Router + TypeScript:** storefront, cart, checkout and admin routes.
- **Commerce data:** connect managed PostgreSQL (Prisma recommended) for products, stock, orders, customers and audit data.
- **Payments:** `api/payments/mpesa/stk-push` is a server-only Daraja boundary. Validate callbacks before recording payment.
- **Admin security:** protect `/admin` with an identity provider, roles and server-side authorization. Never expose Daraja credentials.
- **Media:** use Vercel Blob or Cloudinary direct signed uploads; save URLs and metadata in PostgreSQL.
- **Deployment:** Vercel for Next.js, managed PostgreSQL, and HTTPS Daraja callbacks.

## Run locally

`npm install`, copy `.env.example` to `.env.local`, then run `npm run dev`.

## Launch checklist

Configure production environment variables, implement an authenticated database adapter, configure the Daraja callback, and complete Safaricom sandbox testing.
