# REDmann Studios — Website (React + Vite)

Public website and admin dashboard for REDmann Studios. The API lives in `../redmannbackend`.

## Run locally

```bash
# terminal 1 – API
cd ../redmannbackend && npm install && npm run seed && npm run dev   # :5050

# terminal 2 – website
npm install && npm run dev                                           # :5173
```

Vite forwards `/api` and `/uploads` requests to the API at `http://localhost:5050`.

## Pages
| Route | Purpose |
|---|---|
| `/` | Hero, introduction, featured work, services, selected portfolio, philosophy, testimonials, booking call-to-action |
| `/portfolio`, `/portfolio/:slug` | Gallery filtered by category; project page with lightbox and video embed |
| `/services` | The six services, with buttons to book or request a quote |
| `/about` | Story, Love & Care, approach, values |
| `/bookings` | Package prices (studio/outdoor toggle), 4-step booking form with live availability, custom project enquiry form |
| `/contact` | Contact details and message form |
| `/pay` | Client looks up a booking by reference and email, then pays the deposit or balance through Paystack |
| `/payment/verify` | Paystack return page |
| `/admin` | Dashboard: bookings, enquiries, portfolio uploads, services, packages, testimonials, site settings, team, account |

## Updating content (no developer needed)
- **Portfolio:** Admin → Portfolio → New project → drop images → star (★) the cover → Save. Tick *Featured* to show it on the homepage.
- **Prices:** Admin → Packages. Deposit %, extra-image price and booking notes are under Site settings.
- **Hero image, About text, contact details, blocked dates, time slots:** Admin → Site settings.
- **Testimonials:** Admin → Testimonials. Only published ones appear on the site.

## Deploying to Vercel

Deploy the API (`redmannbackend`) first, because this site needs its URL.

1. On vercel.com, choose **Add New → Project** and import `redmannstudio`. The Vite preset is detected (settings are also in `vercel.json`).
2. Under **Settings → Environment Variables**, add:
   | Variable | Value |
   |---|---|
   | `VITE_API_URL` | API origin, e.g. `https://redmann-api.vercel.app` (no trailing slash). **Required**: the build fails without it |
   | `VITE_GA_ID` | optional, a Google Analytics 4 ID |
3. **Deploy.**
4. **Domain:** add `redmannstudios.com` (and `www`) under Settings → Domains. Optionally give the API `api.redmannstudios.com`.
5. **Back in the API project:** set `CLIENT_URL` to this site's exact URL(s), e.g. `https://redmannstudios.com,https://www.redmannstudios.com`, then redeploy the API. CORS and the Paystack/email links depend on it.
6. **Google Search Console:** submit the sitemap at `https://<api-domain>/sitemap.xml`. It is generated from live portfolio projects.

`vercel.json` adds the single-page-app fallback (so `/portfolio/...` and `/admin/...` work on refresh), long-term caching for built assets, security headers, and `noindex` on `/admin`.

`VITE_*` variables are baked in when the site is built. After changing one, **redeploy**.

Local production check:
```bash
VITE_API_URL=http://localhost:5050 npm run build && npm run preview
```
