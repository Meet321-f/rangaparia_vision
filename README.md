# Rangparia Vision

Rangparia Vision is a luxury eyewear and optometry storefront for Rangparia Opticals in Bilimora, Gujarat. The application is built with React, TypeScript, and Vite, with Supabase for data and authentication and an Express API for server-side endpoints.

## Features

- Browse and search eyewear products, brands, and frame shapes
- Customer registration, sign-in, profiles, orders, cart, and wishlist
- Appointment booking
- Admin tools for products, inventory, orders, appointments, brands, banners, and offers
- Responsive storefront with Supabase-backed data

**Demo Lnk** : https://rangparia-vision-meet.netlify.app/

## Technology

- React 19, TypeScript, Vite 8, and Tailwind CSS
- Supabase (PostgreSQL and Auth)
- Express 5 API with request validation, rate limiting, and security headers

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A Supabase project for live database-backed features

## Run locally

Install the dependencies and configure the frontend:

```sh
npm ci
cp .env.example .env
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` using the values from your Supabase project. Then start the storefront:

```sh
npm run dev
```

The Vite development server prints its local URL (usually `http://localhost:5173`).

### Optional API server

In a second terminal, configure and start the Express API:

```sh
cp server/.env.example server/.env
```

Set the Supabase URL and anon key, and update `CORS_ORIGIN` and `APP_URL` for your local or deployed frontend. Start the API:

```sh
npm run dev:server
```

The API listens on port `4000` by default. `SUPABASE_SERVICE_ROLE_KEY` is optional and must remain server-side; never put it in a `VITE_` variable or commit it.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the storefront into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
| `npm run dev:server` | Run the API in watch mode |
| `npm run start:server` | Run the API |
| `npm run typecheck:server` | Type-check the API |
| `npm run test:server` | Run API tests |

## Database and migrations

The repository includes SQL migrations and rollback scripts in `migrations/`, as well as database migration tooling. Database changes should be reviewed and applied deliberately: take a backup, test against staging first, and follow the runbook relevant to the migration. Do not execute every `.sql` file indiscriminately; some files are historical fixes or rollbacks.

The optional Python migration utility uses database connection settings from the root `.env` (`DATABASE_URL` or `PG*` variables). Review its output and the migration instructions before applying changes to a live database.

## Deployment

Build the storefront with `npm run build` and publish the generated `dist/` directory. The Netlify configuration targets `dist/`, and `public/_redirects` provides the SPA fallback for client-side routes. The `npm run deploy` command additionally requires the Netlify CLI to be installed and authenticated.

Configure production environment variables in the hosting provider. Keep service-role/database credentials server-side, use HTTPS, and set the API's `CORS_ORIGIN` and `APP_URL` to the real production origin.

## Google Search visibility

The page currently has a site-wide title and description in `index.html`, but the repository does not include a sitemap or `robots.txt`. To help Google discover the deployed website:

1. Deploy it on a stable HTTPS domain that you control.
2. Add the domain as a property in [Google Search Console](https://search.google.com/search-console/) and verify ownership, preferably through your DNS provider.
3. Add a `robots.txt` and an XML sitemap at the site's root. Use the real canonical domain, list only public pages, and keep the sitemap up to date.
4. Submit the sitemap in Search Console, inspect the homepage and important public pages, and fix any crawl or indexing issues reported there.
5. For local searches, claim and verify the business in [Google Business Profile](https://www.google.com/business/) and keep the business name, address, phone number, and hours accurate.

Search Console submission helps Google discover pages but does not guarantee indexing or a particular ranking. The current app is a client-rendered React SPA; if important product and category pages are not being indexed reliably, consider server-side rendering or pre-rendering and unique page titles/descriptions for those routes. The production domain is not configured in this repository, so use the actual deployed domain when creating the sitemap and verifying the site.
