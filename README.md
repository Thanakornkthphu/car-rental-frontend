# Prompt Drive

A car rental portfolio built with Next.js and a separate NestJS API. Search by pick-up/return time, book an available car, recover from a declined demo payment, and manage your profile and bookings.

Payments are simulated. Use test card numbers only; this application does not charge money.

## Features

- Date/time search with a shared calendar, Thai display time, and UTC API parameters.
- Car filters, details, image galleries and availability checks.
- Login/signup with an HTTP-only JWT cookie, password requirements and a show/hide control.
- Booking, demo payment, retry on the same booking, cancellation and a 15-minute pending hold.
- Profile name/email editing and avatar uploads.
- Admin car editing, status, gallery uploads, cover selection and photo removal.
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
| Backend | NestJS, Mongoose, MongoDB, JWT |
| Images | Signed Cloudinary uploads from the backend |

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

Expired pending holds become cancelled when availability, booking or payment is next checked. Booking history is retained. Photo removal updates the car's gallery; old Cloudinary assets are retained until separately cleaned up.

## Verification

```sh
npm test
npm run lint
npm run build
npm start
```

Utility tests cover password rules, UTC/local date conversion, rental billing and API car mapping. Backend checks additionally exercise real local Nest/MongoDB requests and concurrent reservations/payments; see its readiness guide.

Saved API contracts and requests live under `postman/`. The `readiness-contract` collection contains request templates generated from the additive OpenAPI contract. `car-rental-flows` contains executable local booking assertions; reset the disposable backend fixtures before each run:

```sh
postman collection lint postman/collections/car-rental-flows
postman collection run postman/collections/car-rental-flows --no-report-events
```

The local failure simulation can reproduce JSON/HTML errors and delayed responses:

```sh
postman simulation run postman/simulations/readiness/readiness.sim.yaml --port 4333 --no-history
```

Point a separate test frontend at `http://127.0.0.1:4333/backend`. POST JSON such as `{ "mode": "slow" }` to its local `/backend/__control` endpoint. Available modes are `normal`, `error`, `html`, and `slow`. This mock is not a production service. The recorded assumptions distinguish simulated failures from behavior verified against the real backend.

See [implementation plan](docs/implementation-plan.md), [booking lifecycle](docs/booking-lifecycle.md), and [verification results](docs/verification-results.md) for the scope, evidence and deployment steps.
