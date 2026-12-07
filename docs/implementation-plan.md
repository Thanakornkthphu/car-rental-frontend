# Prompt Drive implementation plan

Started: 2026-12-06. Scope: frontend and Nest backend readiness.

## Isolation and review

- Run booking/payment checks against a temporary local MongoDB database, never Atlas.
- Use disposable local customer/admin fixtures and demo payment cards.
- Keep tokens, credentials, databases, and raw HTTP reports out of Git.
- Develop and test backend changes in a temporary checkout before applying the reviewed patch to `car-rental-backend`.
- Do not commit, push, deploy, or create real charges as part of this task.

## 1. Booking and payment lifecycle

- [x] Record the current happy path and payment-failure behavior through HTTP.
- [x] Preserve the original booking ID when payment fails or its outcome is unknown.
- [x] Allow the owner to retry payment or cancel a pending booking.
- [x] Bound pending reservations and release expired holds from availability.
- [x] Reject duplicate successful payment and overlapping bookings, including concurrent attempts.
- [x] Preserve ownership/admin authorization and server-calculated prices.
- [x] Save repeatable Postman requests and regression checks with the results.

## 2. Slow/offline/unavailable API handling

- [x] Bound server, proxy, and browser requests with explicit timeouts.
- [x] Keep offline/paused queries out of indefinite loading skeletons.
- [x] Show actionable errors and retry controls without repeating payment mutations automatically.
- [x] Exercise failure paths using real frontend requests against a controlled upstream.
- [x] Remove sensitive response bodies from development logs.

## 3. Profile editing

- [x] Define and implement authenticated name/email updates with validation and duplicate-email handling.
- [x] Add authenticated avatar upload with file validation and safe image storage.
- [x] Connect Edit/Cancel/Save, pending states, success/error feedback, and navbar refresh.
- [x] Verify users cannot change roles or edit another user's account.

## 4. Admin car images and status

- [x] Add authorized image upload for the gallery.
- [x] Support preview, cover selection, image removal, and saving the gallery.
- [x] Edit the actual car status used by availability queries.
- [x] Test admin-only access and invalid/oversized uploads.
- [x] Verify the real Cloudinary account when its credentials are available; otherwise clearly record the unverified provider boundary.

## 5. Portfolio readiness

- [x] Exercise the complete user journey in the browser, including a failed payment and recovery.
- [x] Check mobile layout and keyboard interaction for changed screens.
- [x] Run the relevant backend/frontend tests, TypeScript, lint, and production build.
- [x] Replace starter README content with setup, architecture, demo instructions, API contracts, and repeatable test commands.
- [x] Record final results and any configuration/deployment steps that remain for the owner.

## Result log

Completed locally on 2026-12-06. The tested backend patch is applied to `car-rental-backend`; both repositories remain uncommitted.

- Frontend: 15 tests, lint, TypeScript and production build passed.
- Backend: 34 unit tests, one health e2e test, build and 11 HTTP/database flow groups passed.
- Saved Postman run: 16 requests and 27 assertions passed.
- Browser: booking/payment recovery, cancellation, profile/avatar, admin gallery/status, password controls and six failure/recovery scenarios passed.
- Real Cloudinary uploads were verified; only the test images created by these checks were deleted.
- Supplied accounts were verified with read-only deployed login/profile requests; production records were not changed.

See [verification results](verification-results.md) for the tested boundaries, commands and deployment steps. Render deployment, live payment processing and additional browsers remain outside this local implementation.
