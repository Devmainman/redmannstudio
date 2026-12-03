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

## Production build
```bash
VITE_API_URL=https://api.yourdomain.com npm run build    # outputs dist/
```
Deploy `dist/` to Netlify, Vercel or Cloudflare Pages, with a single-page-app fallback to `index.html`.
Set `VITE_GA_ID` to turn on Google Analytics 4.
