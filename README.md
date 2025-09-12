# Shopify Product Explorer Code Challenge

## Overview

Build a simple Next.js (App Router) web app that allows users to:

1. Enter a query to search by.
2. Fetch products over the Shopify Storefront API
3. Render list of tiles that show product details (title, image, price) in a responsive grid styled with Tailwind CSS.

## Requirements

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

## Submission

- Fork this repo
- Push your code to a feature branch
- Make a PR against this parent repo

---

## Shopify API Docs

- [Storefront API](https://shopify.dev/docs/api/storefront)
- [How to get a Storefront API token](https://shopify.dev/docs/api/storefront#authentication)

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
