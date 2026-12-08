# Ceci Beauty Studio — Gift Cards & Rewards

Web platform for **Ceci Beauty Studio** featuring digital Gift Cards with preferential pricing (e.g., 500 Bs service credit for 480 Bs), one-time gift claim links, live QR payment redemption at reception, and the Club Ceci rewards program.

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS v4 (`Bodoni Moda` + `Manrope`, Obsidian & Champagne Gold theme)
- **Database:** Node.js built-in `node:sqlite` (`DatabaseSync`) stored locally in `data/salon.db`
- **QR & Media:** `qrcode`, `jsqr`

## Local Setup

Requirements: Node.js 22+ (tested on Node 24 with `node:sqlite`).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Seeded Demo Accounts (`/login`)

- **Reception / Admin:** `admin` / `admin123`
- **Demo Client:** `sofia` / `sofia123`

## Key Features

- **Storefront (`/`):** Interactive 3D Gift Card preview, Gift Card packs, salon rituals menu, and embedded narrated tutorial video (`/tutorial-gift-card.mp4`).
- **Client Portal (`/mi-tarjeta`):** Live balance in Bs, Club Ceci reward points, transaction history, and 3D flip-to-QR with fullscreen modal.
- **One-Time Gift Claim Links (`/regalo/[token]`):** Recipients open a single-use link to create their own username/password and activate their Gift Card immediately.
- **Reception Dashboard (`/admin`):** Revenue & liability KPIs, live webcam/manual QR scanner for service redemptions, client/card issuance, balance top-ups, and service catalog management.
