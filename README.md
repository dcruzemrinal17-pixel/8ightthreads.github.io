# 8ightThreads

Static one-page storefront for [8ightthreads.in](https://8ightthreads.in),
hosted on GitHub Pages.

## How it works

- `index.html` — the storefront (compiled Tailwind styles inline).
- `style.css` — interactive layer styles: drawer, product modal, filters,
  reviews, contact/support sections.
- Product photos are embedded in `index.html` as WebP data URLs, so they
  show immediately and the whole store pushes as text (no binary upload).
- `script.js` — product catalogue (five oversized tees, ₹449, MRP ₹599),
  quick view with front/back photos and sizes,
  cart, wishlist, search, newsletter feedback and Instagram DM checkout.
  There is no payment backend: checkout copies the order and opens
  [@8ightthreads](https://www.instagram.com/8ightthreads) DMs for
  confirmation of availability, shipping and payment.
- `reviews.js` — customer reviews carousel.
- `404.html` — redirects old app routes (`/shop`, `/product/…`, `/lookbook`,
  `/about`, `/contact`, `/wishlist`) to the matching store section.
- `admin.html` — owner signpost explaining why there is no web admin login.
  The previous client-side password page was removed for security.
- `content-manager.js` — deprecated no-op kept for cached pages.

Cart, wishlist and newsletter sign-ups are stored in the visitor's own
browser (`localStorage`); nothing is sent to a server.

## Editing products

Update the `PRODUCTS` catalogue in `script.js` and the matching product
card in `index.html` (name, price, image). Keep the slug in
`data-testid="product-card-<slug>"` in sync with the catalogue key.
