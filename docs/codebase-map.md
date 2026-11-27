# Jewaco Codebase Map

This map describes the source exported on 27 November 2026.

| Path | Responsibility |
| --- | --- |
| `src/main.tsx` | React root, query provider, shared styles, and PWA startup |
| `src/App.tsx` | Router composition, application layout, loading, and error boundaries |
| `src/routes.tsx` | Customer and administration routes with access guards |
| `src/pages/` | 44 page components covering the shop, accounts, checkout, offers, and administration |
| `src/components/jewaco/` | Product cards, navigation, filters, banners, offers, PWA prompts, and administration components |
| `src/components/ui/` | Reusable interface primitives |
| `src/hooks/` | Products, categories, cart, wishlist, notifications, settings, and pending admin statistics |
| `src/lib/auth/` | Better Auth server/client configuration, sessions, roles, and route guards |
| `src/lib/store.ts` | Shared client types, state helpers, and demo data used by some unfinished screens |
| `src/server/api/` | 69 method-named Express API handlers |
| `src/server/db/schema.ts` | 22 MySQL table definitions |
| `src/server/db/config.ts` | Database credentials loaded from private Airo-format configuration |
| `src/server/configure.js` | API middleware, static files, and production SPA fallback |
| `src/server/entry.ts` | Exported SSR and metadata entry implementation |
| `public/` | Logo, favicon, web manifest, service worker, analytics, and media helper scripts |
| `export-plugins/` | Included export helpers, including environment-based secret lookup |
| `airo-media.json` | Media references, including externally hosted assets |
| `vite.config.ts` | Frontend build, API route compilation, and server bundle |

```mermaid
flowchart TD
    UI["Customer and admin screens"] --> Hooks["Queries and state hooks"]
    UI --> Auth["Session and role guards"]
    Hooks --> API["Express API handlers"]
    Auth --> API
    API --> DB["Drizzle and MySQL"]
    API --> Payments["Paystack and payment review"]
```

The schema covers users, sessions, accounts, verification, products, categories, brands, carts, orders, offers, payment evidence, addresses, wallets, banners, settings, notifications, and wishlists. A table definition does not mean every corresponding workflow is complete; see [Product scope](product-scope.md).
