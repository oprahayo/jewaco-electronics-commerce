# Jewaco Electronics — Engineering Case Study

**Developer:** Afolayan Opeyemi Ayomikun-Oprah  
**Role:** End-to-end project development using GoDaddy Airo AI Builder  
**Client business:** JEWAKO ENTERPRISE (Jewaco Electronics storefront)  
**Commercial milestone:** Project invoice dated 31 March 2026  
**Source publication reviewed:** 27 November 2026

[Repository](https://github.com/oprahayo/jewaco-electronics-commerce) · [Project website](https://jewaco.ng) · [Developer profile](https://github.com/oprahayo)

![Jewaco storefront](screenshots/01-homepage-desktop.jpg)

## The problem and intended value

Jewaco brings electronics shopping and retail administration into one application. Customers need to discover products, compare options, negotiate a price, and move toward an order. Staff need to maintain catalogue information, respond to offers, and review orders and payment evidence.

The implementation combines a conventional catalogue and checkout with offers, counter-offers, and WhatsApp-assisted enquiries. Its intended value is a more connected shopping and staff workflow. No revenue increase, conversion uplift, customer count, or operational saving is claimed here: those outcomes require separately verified business records.

## My responsibility and development method

I was responsible for developing the project end to end, using GoDaddy Airo AI Builder as a development tool. That scope covers the application as a whole, including the customer experience and administration workflows represented in this source.

The codebase combines generated application code, third-party libraries, and project configuration. The repository publication was assisted by Codex, including export inspection, standalone-build compatibility, settings-response protection, tests, and documentation. These publication changes are recorded in the [source import record](source-import.md). Tool assistance is disclosed so a reviewer can distinguish my project responsibility from the provenance of individual code sections.

An iWorks project invoice dated 31 March 2026 documents hosting/domain services and ecommerce development with negotiation and crypto-payment workflows for the client business. This is a commercial milestone; it does not establish the domain registration date or the exact development start or launch date. The supporting commercial and business records are retained privately.

The source was supplied for publication on 27 November 2026. This import date is not presented as the original development start or launch date, and the export does not include the original platform's Git history.

## What is available to inspect

The export contains 44 page components, 69 API handlers, and 22 MySQL table definitions. These are source counts, not acceptance-test results.

| Capability | Implementation evidence | Engineering skill to review |
| --- | --- | --- |
| Catalogue and shopping interface | [Product queries](../src/hooks/useProducts.ts), [routes](../src/routes.tsx), [commerce components](../src/components/jewaco/) | Responsive interfaces, state management, loading and error handling |
| Price negotiation | [Offer hook](../src/hooks/useOffers.ts), [offer actions](../src/server/api/offers/[id]/action/POST.ts) | State transitions, permission checks, event records, notifications |
| Customer and staff access | [Authentication configuration](../src/lib/auth/auth.ts), [route composition](../src/routes.tsx) | Session integration, roles, client and server access boundaries |
| Commerce data | [Database schema](../src/server/db/schema.ts), [order creation](../src/server/api/orders/POST.ts) | Relational modelling and backend workflows |
| Payments and review | [Payment routes](../src/server/api/payments/), [bank-transfer administration](../src/server/api/admin/bank-transfers/) | Provider integration and manual review paths |
| Public configuration | [Settings endpoint](../src/server/api/settings/GET.ts), [regression tests](../src/server/public-settings.test.ts) | Explicit data exposure boundaries and regression coverage |
| Standalone delivery | [Build configuration](../vite.config.ts), [development guide](development.md) | Dependency repair, environment configuration, reproducible builds |

## Architecture and trade-offs

**Interface and backend.** React, TypeScript, React Router, reusable UI components, TanStack Query, and focused hooks organise the browser application. Express handlers provide the server operations. This makes both layers inspectable in one repository; it also means the complete application needs a Node.js runtime and database. A static GitHub Pages deployment cannot provide the backend.

**Relational commerce model.** MySQL with Drizzle represents users, products, categories, brands, carts, orders, offers, offer events, payment evidence, and administration settings. Keeping offers and their events separate allows the interface to display negotiation history. Live transaction behaviour and concurrent updates still need testing against a configured database.

**Negotiation workflow.** The offer action handler supports staff acceptance, rejection, and counter-offers. It checks the session and role, restricts customer actions to accepting their own countered offers, updates the offer, records an event, and creates a notification. This provides a concrete backend review path beyond the storefront screenshots. It is not evidence that every edge case or concurrency condition has been resolved.

**Authentication and permissions.** Better Auth provides the session integration and an additional role field that cannot be set through ordinary signup input. Route guards shape the interface, while handlers such as offer actions check permissions on the server. Production origin rules and role permissions need environment-specific review before deployment.

**Mobile experience.** Responsive navigation, compact product grids, a manifest, service worker, and installation prompts support a mobile-oriented storefront. PWA installation support is not a claim that checkout, payment verification, or account changes operate offline.

**Portability.** The Airo export referenced development plugins that were not included in the ZIP. Publication preparation removed those unavailable build references, repaired missing peer-dependency lock entries, and documented the runtime configuration. Hosted media and database records remain separate from the repository.

## A concrete publication improvement

The public settings response now selects explicitly public keys instead of returning arbitrary settings rows. New or private configuration keys are excluded by default. The admin settings form also preserves existing private values when those fields are left blank. Three regression tests cover the public response behaviour.

This change is available for source review in the GitHub import. Publishing it to GitHub did not deploy it back to the GoDaddy-hosted site. It is a focused improvement, not a comprehensive security audit.

## Validation and current boundaries

| Check during publication | Result |
| --- | --- |
| Clean dependency installation | Passed |
| Production build | Passed; frontend assets and server bundle generated |
| TypeScript | Passed |
| Public-settings regression tests | 3 passed |
| Full inherited Vitest suite | 45 passed, 4 assertion failures, and 4 additional suites unable to load |
| Live database, payment, and order acceptance tests | Not performed |

The inherited failures involve omitted Airo template modules, formatting-plugin expectations, and an integration suite requiring private database configuration. Full details and reproduction instructions are in [Development and validation](development.md).

Saved cards and bank accounts remain coming-soon screens; wallet actions are incomplete, cars use demo records, and the KYC screen does not persist submissions. See [Product scope](product-scope.md). Production customer data, orders, credentials, and remote media are not included in the export.

## What this project demonstrates

For a technical interview or client review, Jewaco provides inspectable evidence of a complete commerce application's structure: responsive screens, server operations, relational data, authentication integration, negotiation, and retail administration. My end-to-end responsibility can be discussed alongside the source and the disclosed development tools.

The next engineering priorities are configured-environment acceptance tests, inherited test-suite repair, payment and order edge-case review, and completion or removal of unfinished screens. Business impact should be added only when supported by dated records and client confirmation.
