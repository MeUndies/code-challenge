# Shopify Product Explorer Code Challenge

## Overview

Build a simple Next.js (App Router) web app that allows users to:

1. Enter a query to search by.
2. Fetch products over the Shopify Storefront API
3. Render list of tiles that show product details (title, image, price) in a responsive grid styled with Tailwind CSS.

## Requirements
To get started, you'll need a Shopify development store with some products. You can create a dev store via the Partners dashboard,
and fill the store with dummy products using the Shopify CLI.

- Use Next.js (App Router) with React and TypeScript.
- Use Tailwind CSS for styling.
- Use the Shopify Storefront API (GraphQL) to fetch products.
- No external CSS libraries except Tailwind.
- Provide clear error handling.

## Bonus (Optional)

- Use SSR and server functions for data fetching
- Add a modal to show more product details.
- Paginate results if more than 20 products.
- Allow adding product to cart
- Allow tag, metafield, or product type filters

---

## Setup Instructions

1. Clone this repo.
2. Run `yarn`.
3. Start the dev server: `yarn dev`.
4. Open [http://localhost:3000](http://localhost:3000).

### Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Submission

- Fork this repo
- Push your code to a feature branch
- Make a PR against this parent repo

---

## Shopify API Docs

- [Storefront API](https://shopify.dev/docs/api/storefront)
- [How to get a Storefront API token](https://shopify.dev/docs/api/storefront#authentication)
