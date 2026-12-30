# Khalif Brands

Online shop and admin for Khalif Brands: printing, design and branding in Nairobi. Next.js, PostgreSQL (Neon), photos and customers' pictures on Vercel Blob, hosted on Vercel.

## Run it on this computer

```bash
npm install
npm run build
npm start
```

Shop: http://localhost:3900. Admin: http://localhost:3900/admin (the first visit creates the owner account). Data and photos are kept in `.data/`.

## The admin

Orders (status, delivery fee, paid, the names to print, WhatsApp the customer), price requests, products (photos, a video, sizes or other choices with prices, what can be personalised, stock, hide or delete), categories, delivery areas and pickup, and settings (payment number, homepage text, contacts, and the owner's name, email and password).

Customers order without an account. Prices and stock are always checked on the server.

## Payments

By hand: put a till or Pochi number in Settings. Customers see it on their order page and tap "I have paid"; the owner checks the money and ticks Paid.

Automatic M-Pesa: add the `MPESA_` settings from `.env.example` in Vercel and deploy again. The order page then sends the PIN request to the customer's phone and marks the order paid when Safaricom confirms the full amount. Try it with `MPESA_ENV=sandbox` before `live`.

## Going live

1. In Vercel, connect a Neon database and a **public** Blob store to the project, both in Frankfurt (see `vercel.json`). Vercel fills in their keys. Tables and starter products are created by the shop.
2. Deploy, then make a one-time link with `vercel env run -e production -- node scripts/setup-link.mjs https://the-shop-address`, open it and create the owner login. It works once, for one hour. Without it nobody can claim the shop.
3. After adding a domain, set `SITE_URL` and deploy again.

Vercel's free Hobby plan does not allow commercial use, so a shop taking real orders needs Pro.

**Forgotten password:** make a new one-time link the same way. It replaces the owner login and signs out other devices.

## Tests

`npm run build && npm test` runs the shop with an empty database in Microsoft Edge (`BROWSER_CHANNEL=chrome` for Chrome). M-Pesa is tested against a stand-in, never the real service.
