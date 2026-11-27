# Jewaco Product Scope

## Application source

The exported application includes customer journeys for catalogue discovery, product evaluation, wishlist and cart management, account creation, saved addresses, price negotiation, checkout, payment history, notifications, and support.

Administration screens and API handlers cover products, categories, brands, banners, orders, offers, customers, app settings, and review of bank-transfer or crypto-payment submissions. Paystack has initialization, configuration, and verification handlers. The authentication model defines `customer`, `store_keeper`, `manager`, and `super_admin` roles.

Desktop uses a wide header and catalogue navigation. Mobile uses a compact header, filters, two-column product cards, persistent bottom navigation, and PWA installation controls.

## Implementation boundaries

| Feature | Status in this export |
| --- | --- |
| Catalogue, cart, wishlist, offers, orders, addresses, admin CRUD | UI and backend handlers present; require configured MySQL and end-to-end testing |
| Paystack | Integration source present; no live transaction run during this publication |
| Bank transfer and crypto | Submission and admin-review source present; not automatic payment settlement |
| Flutterwave | No API implementation found in the exported handlers |
| Cards and bank-account management | Coming-soon screens |
| Wallet | Schema and interface exist; some actions marked coming soon |
| Cars | Screens use `DEMO_CARS` |
| KYC | Capture/review UI; submit updates local screen state without backend persistence |
| Hosted catalogue and media | Live database content is not in the ZIP; some images are external references |
| Production deployment | This commit publishes source to GitHub; it does not change the hosted GoDaddy application |

## Settings publication change

The public settings response now uses an explicit allowlist. Private payment and SMTP fields are not returned to the browser. Private configuration fields in the administration form are write-only; leaving them blank preserves saved values. This change needs deployment to the live application separately before it can protect that environment.

Before a new production rollout, complete configured-environment testing for payments, order totals and ownership, stock updates, authentication origins, and the intended roles. Source publication is not a production acceptance or security certification.
