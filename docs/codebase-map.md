# Jewaco Codebase Map

This document records the application structure observed from the running React/Vite preview. Airo development tooling is excluded so the map stays focused on the Jewaco implementation.

```text
src/
├── App.tsx
├── main.tsx
├── routes.tsx
├── assets/
│   └── logo-data.ts
├── layouts/
│   ├── RootLayout.tsx
│   └── Website.tsx
├── components/
│   ├── CookieBanner.tsx
│   ├── CookieBannerErrorBoundary.tsx
│   ├── Spinner.tsx
│   ├── jewaco/
│   │   ├── AlertTicker.tsx
│   │   ├── AuthPromptModal.tsx
│   │   ├── BottomNav.tsx
│   │   ├── DesktopNav.tsx
│   │   ├── FilterSheet.tsx
│   │   ├── FlashScreen.tsx
│   │   ├── HeroCarousel.tsx
│   │   ├── Logo.tsx
│   │   ├── NotificationBell.tsx
│   │   ├── PWAInstallPrompt.tsx
│   │   ├── PWATestBanner.tsx
│   │   ├── ProductCard.tsx
│   │   ├── SkeletonLoader.tsx
│   │   └── WhatsAppFAB.tsx
│   └── ui/
│       ├── button.tsx
│       └── input.tsx
├── hooks/
│   ├── useAdminPendingStats.ts
│   ├── useCart.ts
│   ├── useCategoriesAndBrands.ts
│   ├── useNotifications.ts
│   ├── useProducts.ts
│   ├── useSettings.ts
│   └── useWishlist.ts
├── lib/
│   ├── auth/
│   │   └── auth-client.tsx
│   ├── notifications.ts
│   ├── store.ts
│   └── utils.ts
└── pages/
    └── index.tsx
```

## Verified dependencies

The running module graph confirms use of:

- React and React DOM
- TypeScript/TSX source modules
- Vite and React Refresh
- React Router DOM
- TanStack React Query
- Better Auth React client
- Motion for React
- React Helmet
- Lucide React
- Radix Slot
- Class Variance Authority, `clsx`, and `tailwind-merge`
- Lexical editor packages for rich-content surfaces
- `html-to-image` for image-generation/export use cases

## Architectural reading

The application separates responsibilities into:

1. Route and layout composition.
2. Reusable Jewaco-specific presentation components.
3. Focused data/state hooks for products, categories, cart, wishlist, notifications, and settings.
4. Shared authentication, notification, store, and utility modules.
5. Responsive desktop and mobile navigation systems.

This structure keeps sales-channel UI separate from catalogue and customer state, making the application easier to extend with checkout, payments, order tracking, admin tools, and production APIs.
