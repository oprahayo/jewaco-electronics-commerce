# Jewaco Electronics

**A mobile-first electronics storefront with price negotiation, customer accounts, order management, and an installable PWA experience.**

[Website](https://jewaco.ng) · [Airo-hosted site](https://jewaco.c37.airoapp.ai) · [Developer profile](https://github.com/oprahayo) · [Setup guide](docs/development.md)

![Jewaco storefront](docs/screenshots/01-homepage-desktop.jpg)

Jewaco brings product discovery, negotiated offers, checkout, and retail administration into one web application for a Nigerian electronics business. The interface combines a desktop catalogue with a compact mobile layout, two-column product grids, bottom navigation, and WhatsApp-assisted enquiries.

Project by **Afolayan Opeyemi Ayomikun-Oprah**, developed with GoDaddy Airo AI Builder. This repository contains the actual exported application source, with documented changes for standalone builds and safer settings responses. The [import record](docs/source-import.md) identifies the export and the publication changes.

## Inside the project

| Area | Source included |
| --- | --- |
| Storefront | Products, category and brand filters, search, product details, wishlist, cart, and promotional banners |
| Negotiation | Offers, counter-offer actions, offer events, and customer offer screens |
| Checkout | Order creation, Paystack initialization and verification routes, bank-transfer proof, and manual crypto-payment review |
| Accounts | Better Auth email/password integration, protected pages, profiles, and saved delivery addresses |
| Administration | Products, inventory fields, categories, brands, orders, customers, offers, banners, settings, and payment review |
| Roles | Customer, store keeper, manager, and super administrator |
| Mobile | Responsive navigation, web manifest, service worker, and install prompts |

The export contains **44 page components, 69 API handlers, and 22 MySQL table definitions**. These counts describe source coverage, not completed end-to-end acceptance tests.

## Technology

| Layer | Stack |
| --- | --- |
| Interface | React 19, TypeScript, React Router, Tailwind CSS, Radix UI, Lucide, Motion |
| Data and state | TanStack Query, Zustand, focused catalogue and commerce hooks |
| Backend | Express 5 and file-based API routes through Vite |
| Database | MySQL, mysql2, Drizzle ORM and Drizzle Kit |
| Authentication | Better Auth with role-aware route guards |
| Tooling | Vite 6, esbuild, Vitest, React Testing Library, ESLint |

Browse the [codebase map](docs/codebase-map.md) for entry points and the [product scope](docs/product-scope.md) for implementation boundaries.

## Build and inspect

Use **Node.js 22.22 or newer** and npm.

```bash
git clone https://github.com/oprahayo/jewaco-electronics-commerce.git
cd jewaco-electronics-commerce
npm ci
npm run build
npm run type-check
```

The build produces frontend assets and `dist/server.bundle.cjs`. Running the full application also requires MySQL and private runtime configuration; follow the [setup guide](docs/development.md) before `npm run dev:local` or `npm start`.

GitHub stores the source. GitHub Pages alone cannot run this application's Express API and MySQL backend.

## Screenshots

These images document an earlier hosted preview. The source in this repository comes from the export supplied on **27 November 2026**.

| Product details | Product search |
| --- | --- |
| ![Product details](docs/screenshots/02-product-details.jpg) | ![Product search](docs/screenshots/05-product-search.jpg) |

<img src="docs/screenshots/06-mobile-storefront.jpg" alt="Jewaco mobile storefront" width="360">

## Current status

The source export is available for technical review and further development. Build, TypeScript, and test results are recorded in [Development and validation](docs/development.md).

Some screens are unfinished: saved cards and bank accounts show coming-soon states, wallet actions are incomplete, cars use demo records, and the KYC screen does not persist a verification submission. Production catalogue records, customer data, orders, hosted media, and live credentials are not part of the source ZIP.

The GitHub import is not a new production deployment. Payment, authentication, and order workflows require testing against a configured environment before a fresh deployment.

## Portfolio focus

- Translating retail requirements into customer and administration workflows.
- Designing responsive catalogue, product, account, and checkout interfaces.
- Structuring a React/TypeScript frontend around reusable components and focused hooks.
- Connecting server routes, relational data models, role-aware access, and payment integrations.
- Preparing an Airo export for source review, reproducible builds, and continued development.

See [NOTICE.md](NOTICE.md) for source, branding, and third-party notices.
