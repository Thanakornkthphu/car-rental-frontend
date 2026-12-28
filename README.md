# Prompt Drive

A car rental portfolio built with Next.js and a separate NestJS API. Search by pick-up/return time, book an available car, recover from a declined demo payment, and manage your profile and bookings.

Payments are simulated. Use test card numbers only; this application does not charge money.

**Project status and handoff:** Read [project progress](docs/project-progress.md) for the current implementation, prioritized remaining work, verification, and the next session's starting point. Update it in every commit, as required by [AGENTS.md](AGENTS.md).

## Features

- Date/time search with a shared calendar, Thai display time, and UTC API parameters.
- Car filters, details, image galleries and availability checks.
- Login/signup with an HTTP-only JWT cookie, password requirements and a show/hide control.
- Booking, demo payment, retry on the same booking, cancellation and a 15-minute pending hold.
- Profile name/email editing, avatar preview/uploads, and shared profile/navbar photos.
- Admin car editing, status, gallery uploads, cover selection and photo removal.
- Paginated admin bookings and API-side My Bookings search, with compatibility for older backends.
- Bounded API requests, offline feedback, recoverable errors and retry controls.

## Preview

![Profile editing on a 390px mobile viewport](docs/screenshots/profile-mobile.png)

## Stack and architecture

| Concern | Technology |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS 4, shared components, Lucide icons |
| Server state | TanStack Query 5 |
| Client UI state | Zustand (theme), local component state |
| HTTP | Axios, same-origin Next route handler |
| Backend | NestJS, TypeScript running on Node.js |
| Database | MongoDB Atlas through Mongoose |
| Authentication | JWT, Passport, bcrypt password hashing |
| API documentation | Swagger |
| Images | Signed Cloudinary uploads from the backend |
| Deployment | Backend on Render; frontend planned for Vercel |

The known backend URL is `https://car-rental-backend-989i.onrender.com`. A deployed frontend URL has not been verified; local development uses `http://localhost:3000`. The planned frontend host is Vercel (owner decision, 2026-12-27). This does not mean a Vercel deployment has been created.

```mermaid
flowchart LR
  Browser -->|Queries, profile, uploads| Proxy[Next /api/*]
  Browser -->|Auth and booking actions| Actions[Next Server Actions]
  Proxy -->|Cookie JWT to Bearer| API[NestJS API]
  Actions --> API
  API --> DB[(MongoDB)]
  API -->|Signed upload| Images[Cloudinary]
  Images -->|Public image URLs| Browser
```

The cookie is read on the server; the JWT is not stored in localStorage. Browser queries share the `carsQueryKey` declared in `src/core/constants/query-key.constant.ts`. Successful car/booking mutations invalidate the relevant cached availability. Queries stay fresh for 60 seconds and retry a failed GET once; payment mutations are not retried automatically.

## Run locally

Use Node 20.19+ (tested with Node 20.20). Install dependencies with `npm ci`, then create `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:4321
```

Optionally set `NEXT_PUBLIC_DEMO_ACCOUNT` to a **public, verified** demo login label. It only controls the text on the login page; it does not create an account. The label stays hidden when unset. Never use a private test account/password for this public variable.

Start the local backend using `car-rental-backend/docs/readiness.md`, then run:

```sh
npm run dev
```

Open `http://localhost:3000`. The local test API supplies `driver@prompt-drive.test` and `admin@prompt-drive.test`, both with the fixture password `FlowCheck123!`, after running its seed command. These are disposable local accounts. Credentials supplied privately for testing are not published here.

To use the deployed API instead, set the base URL to `https://car-rental-backend-989i.onrender.com`. Deploy the backend changes before using the new profile/image endpoints. Cloudinary keys belong only in backend environment settings, including Render's environment, and are never needed by the frontend.

## Try the booking flow

1. Sign up or log in, then choose pick-up and return times on the homepage.
2. Search, open an available car and continue to checkout.
3. Use `4000000000000002` for a declined demo payment.
4. Retry the existing booking with `4111111111111111`, any name, a future month/year selected in the expiry picker, and `123` as the test CVV.
5. Open My Bookings to view or cancel it. Pending payments can also be resumed from the booking detail page.

Expired pending holds become cancelled when availability, booking or payment is next checked. The payment form displays the API deadline and refreshes when it expires. Booking history is retained. Photo removal updates the car's gallery; the backend's `docs/image-lifecycle.md` describes retention and a read-only audit of old, unreferenced images.

## Verification

```sh
npm test
npm run lint
npm run build
npm start
```

Utility tests cover password rules, UTC/local date conversion, rental billing, expiry, upstream errors and API car mapping. Backend checks additionally exercise real local Nest/MongoDB requests, paginated search/ownership and concurrent reservations/payments; see its readiness guide.

Repeatable browser tests use Chromium and a disposable API model:

```sh
npx playwright install chromium
npm run test:e2e
```

This starts Next on `127.0.0.1:3100` and the API model on `127.0.0.1:4500`, using `.next-e2e` so the usual dev server is unaffected. These ports must be free. The suite covers login/logout, the HTTP-only cookie, avatar preview/save, confirmation status, date search, declined payment/retry/cancellation, expiry, admin editing/pagination, shared fields and upstream challenge errors. It exercises real pages, server actions and HTTP calls; auth validation, the database and image uploads are modeled. Real Cloudinary upload and deployed-service availability require separate checks.

[Frontend CI](.github/workflows/ci.yml) runs install, unit tests, lint, production build and browser tests on pull requests and pushes to `main`. It has not been run on GitHub for the current uncommitted changes. To check a production build alongside a running local dev server, use `NEXT_E2E=1 npm run build` while the browser suite is stopped.

Saved API contracts and requests live under `postman/`. The `readiness-contract` collection contains request templates for the additive OpenAPI contract. `car-rental-flows` contains executable local booking assertions; reset the disposable backend fixtures before each run:

```sh
postman collection lint postman/collections/car-rental-flows
postman collection run postman/collections/car-rental-flows --no-report-events
```

The local failure simulation can reproduce JSON/HTML errors and delayed responses:

```sh
postman simulation run postman/simulations/readiness/readiness.sim.yaml --port 4333 --no-history
```

Point a separate test frontend at `http://127.0.0.1:4333/backend`. POST JSON such as `{ "mode": "slow" }` to its local `/backend/__control` endpoint. Available modes are `normal`, `error`, `html`, `slow`, and `challenge`. The same handler runs standalone for browser tests. Uploads return a local image and fixture tokens are simulated. This mock is not a production service. The recorded assumptions distinguish simulated failures from behavior verified against the real backend.

Check the deployed API without sending credentials or creating data:

```sh
postman collection run postman/collections/deployment-checks --no-report-events --timeout-request 45000
```

Earlier probes on 2026-12-27 returned 429, with HTML and `cf-mitigated: challenge` on empty login. A later run passed all six assertions: cars returned JSON 200 after 32.5 seconds, empty login reached validation with JSON 400, and a supplied private test account could log in. No hosting rules were changed; the intermittent block's cause and cold-start behavior remain unverified. Frontend error handling shows a readable service error when a challenge occurs. See [Cloudflare challenge detection](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/).

Frontend deployment is planned for Vercel. Configure `NEXT_PUBLIC_API_URL` with the Render API URL, deploy the backend changes first, and verify the public frontend flow before adding a portfolio link. A Vercel deployment will still depend on the Render API being reachable. No frontend deployment was created during this work.

See [implementation plan](docs/implementation-plan.md), [booking lifecycle](docs/booking-lifecycle.md), and [verification results](docs/verification-results.md) for the scope, evidence and deployment steps.
