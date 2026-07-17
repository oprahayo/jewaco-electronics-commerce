# Jewaco Product Scope

## Core customer journeys

### Product discovery

- Browse a large catalogue by category and brand.
- Use responsive search to find products by keyword or manufacturer.
- Review current pricing, previous pricing, savings, and negotiable status.
- Save products to a wishlist or continue to the product page.

### Product evaluation

- Review multiple product images.
- Read product descriptions and specifications.
- Confirm stock availability.
- Compare the current price with the previous price.
- Ask questions through a prefilled WhatsApp conversation.

### Conversion

- Add an item to the cart.
- Negotiate eligible product prices.
- Sign in or create an account when entering protected commerce flows.
- Continue through customer-specific cart, offer, wishlist, and history experiences.

### Retention and support

- Receive notification prompts.
- Return to saved wishlist items.
- Review customer history.
- Use persistent WhatsApp support.
- Install the storefront as a progressive web app.

## Responsive behavior

Desktop uses a wide header, category/brand navigation, promotional carousel, and multi-column catalogue. Mobile changes to a compact branded header, dedicated search/filter action, horizontal category controls, two-column product grid, and persistent bottom navigation.

## Production-readiness considerations

- Replace the preview URL with the production domain after launch.
- Disable PWA test controls in the production build.
- Connect the final payment and delivery policies.
- Confirm production analytics and cookie-consent configuration.
- Run accessibility, performance, SEO, and checkout acceptance tests.
- Protect private environment variables and service credentials through the hosting provider.
