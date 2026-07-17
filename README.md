# Jewaco Electronics Commerce Platform

[![Portfolio case study](https://img.shields.io/badge/portfolio-case%20study-3157D5)](https://github.com/oprahayo)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827)
![TypeScript](https://img.shields.io/badge/TypeScript-frontend-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-powered-646CFF?logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)

Jewaco Electronics is a production-style ecommerce experience for a Nigerian electronics retailer. I designed and built the responsive storefront around a large product catalogue, fast product discovery, account-protected commerce flows, negotiated offers, WhatsApp-assisted sales, and an installable mobile experience.

[![Jewaco Electronics desktop storefront](docs/screenshots/01-homepage-desktop.jpg)](https://7z4hnammb2.preview.c37.airoapp.ai/?airoShareToken=6dqNtT6FQV5G)

[Open the live preview](https://7z4hnammb2.preview.c37.airoapp.ai/?airoShareToken=6dqNtT6FQV5G)

## Project overview

| Area | Implementation |
| --- | --- |
| Product | Electronics ecommerce storefront and progressive web app |
| Catalogue | 417 products across appliances, electronics, power products, and accessories |
| Frontend | React, TypeScript, and Vite |
| Routing | React Router |
| Data layer | TanStack Query with focused catalogue, cart, wishlist, notification, and settings hooks |
| Authentication | Better Auth React client with protected customer flows |
| Interface | Responsive desktop/mobile UI, Motion, Lucide icons, CVA utilities, and DM Sans |
| Discovery | Product, category, brand, and keyword search |
| Commerce | Product pricing, discounts, cart, wishlist, customer accounts, and negotiated offers |
| Conversion | WhatsApp product enquiries, sticky support actions, and promotional campaigns |
| Delivery status | Airo preview; the production domain currently displays a coming-soon page |

## What the product demonstrates

- A real catalogue experience capable of presenting hundreds of products without losing navigation clarity
- Responsive product grids, category filters, brand discovery, promotional carousels, and mobile bottom navigation
- Product-detail pages with imagery, descriptions, specifications, stock state, savings, wishlist, cart, negotiation, and WhatsApp actions
- Authentication and account-creation interfaces for customer-only commerce features
- Search with responsive results, discount presentation, and fast product discovery
- PWA installation surfaces and a dedicated mobile storefront layout
- Cookie-consent, security messaging, notification surfaces, and reusable loading states
- Modular React architecture built around reusable layouts, product cards, navigation, filters, hooks, and state utilities

## Screenshot gallery

### Desktop catalogue

![Jewaco desktop catalogue](docs/screenshots/01-homepage-desktop.jpg)

### Product details and conversion actions

![Jewaco product details](docs/screenshots/02-product-details.jpg)

### Customer authentication

![Jewaco customer login](docs/screenshots/03-authentication.jpg)

### Account creation

![Jewaco account creation](docs/screenshots/04-account-creation.jpg)

### Product search

![Jewaco product search](docs/screenshots/05-product-search.jpg)

### Mobile and PWA experience

<p align="center">
  <img src="docs/screenshots/06-mobile-storefront.jpg" alt="Jewaco mobile storefront" width="390">
</p>

## Architecture

```mermaid
flowchart LR
    Customer["Desktop or mobile customer"] --> UI["React + TypeScript interface"]
    UI --> Router["React Router screens"]
    UI --> Components["Reusable Jewaco components"]
    Router --> Hooks["Catalogue and commerce hooks"]
    Components --> Hooks
    Hooks --> Query["TanStack Query data layer"]
    Hooks --> Store["Cart and wishlist state"]
    Query --> Services["Commerce and account services"]
    Store --> Services
    Services --> Catalogue["Products, brands and categories"]
    Services --> Accounts["Authentication and customer records"]
    Services --> Engagement["Offers, notifications and WhatsApp"]
```

The verified source structure and engineering notes are documented in [Codebase map](docs/codebase-map.md) and [Product scope](docs/product-scope.md).

## Source-code status

The working implementation is maintained in the private Airo project workspace. This public repository is a technical portfolio case study containing verified screenshots, architecture, feature scope, and the observable codebase structure. It does not pretend to be the primary development repository.

Where client and project permissions allow, I can provide a guided technical walkthrough or approved code samples during an interview or project review.

## My contribution

- Product and ecommerce experience design
- Responsive storefront and mobile/PWA interface
- Catalogue, search, product, authentication, cart, wishlist, and offer workflows
- Conversion-focused WhatsApp and negotiation features
- Component, hook, state, and route organisation
- Preview deployment and production-readiness planning

## Portfolio relevance

Jewaco demonstrates my ability to translate a commercial retail requirement into a structured product experience that works across desktop and mobile. It shows practical React engineering, ecommerce UX, catalogue design, conversion strategy, responsive implementation, and deployment awareness.

Built by [Afolayan Opeyemi Ayomikun](https://github.com/oprahayo).
