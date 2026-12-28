# QRMenu — Brand Website Redesign

A complete Persian, RTL, responsive marketing website for QRMenu built with Next.js App Router, React, TypeScript and custom CSS.

## Included

- Responsive RTL marketing site
- Hero section with a mobile menu preview
- Interactive cafe / restaurant / fast-food template selector
- Pizza Paz portfolio case study linking to the live website
- Features, comparison, ordering process, pricing tiers and FAQ
- WhatsApp CTAs with prefilled, section-specific messages
- SEO metadata, Open Graph, robots and sitemap
- Locally stored hero image and SVG favicon

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Before publishing

1. Open `lib/site.ts` and replace `whatsappNumber` with the business WhatsApp number in international format without `+` (example: `989121234567`). The default is intentionally blank, so it will not send customers to an incorrect number.
2. Confirm that the published URL remains `https://qr-menus.ir` or update `siteConfig.url`.
3. Confirm permission to use Pizza Paz's name, logo, screenshots and other branded assets in public marketing. The current Pizza Paz showcase links to the live project and explicitly labels the food photograph as a conceptual presentation image, not a screenshot of the client website.
4. Review the package descriptions and operational commitments before publishing.

## Build

```bash
npm run build
```

The project is configured for an exportable frontend deployment. No online-ordering, payment, account, CMS or admin-panel functionality is claimed in this marketing template.

## Notes

The page copy avoids technical hosting language and describes the customer experience. Update pricing, WhatsApp details and portfolio media only with confirmed information.
