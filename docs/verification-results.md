# Verification results

Latest rerun: [Full test — 7 December 2026](full-test-2026-12-07.md), including production browser checks and measured backend coverage. The results below retain the earlier implementation history.

Verified locally on 2026-12-06. The backend changes have been applied to `/Users/mackay/Desktop/car-rental-backend`. Neither repository has been committed, pushed or deployed by this task.

## Automated checks

| Check | Result | Boundary |
| --- | --- | --- |
| Frontend `npm test` | 15 passed | Password criteria, billing, dates and car mapping; Node 20.20 |
| Frontend `npm run lint` | Passed | Whole repository, including the CommonJS Postman mock |
| Frontend `npm run build` | Passed | Next.js 16.2.10 production build and TypeScript; all routes generated |
| Backend `npm test -- --runInBand` | 10 suites, 34 tests passed | Validation and service/unit checks |
| Backend `npm run test:e2e -- --runInBand` | 1 passed | Nest health request with isolated local configuration |
| Backend build and `test:flows` | 11 groups passed | Real HTTP requests, actual Nest validation/guards and local MongoDB replica set |
| Postman collection lint | 16 flow requests and 3 contract templates passed | Collection v3 structure |
| OpenAPI syntax lint | Passed | Additive profile/image contract |
| Saved Postman flow run | 16 requests, 27 assertions, 0 failures | Local real backend; fresh disposable fixtures |

The last Postman run printed:

```text
----------------------------------------------------------------------
|                         |            executed |             failed |
--------------------------+---------------------+---------------------
|              iterations |                   1 |                  0 |
--------------------------+---------------------+---------------------
|                requests |                  16 |                  0 |
--------------------------+---------------------+---------------------
|            test-scripts |                  16 |                  0 |
--------------------------+---------------------+---------------------
|      prerequest-scripts |                   0 |                  0 |
--------------------------+---------------------+---------------------
|              assertions |                  27 |                  0 |
----------------------------------------------------------------------
| total run duration: 620 ms                                         |
----------------------------------------------------------------------
| total data received: 5.1 KB (approx)                               |
----------------------------------------------------------------------
| average response time: 14 ms [min: 1 ms, max: 111 ms, s.d.: 25 ms] |
----------------------------------------------------------------------
```

These timings describe localhost checks, not Render performance. Postman was signed out, so no cloud run report or workspace publication was created. The generated three-request contract collection contains manual templates; the executable assertions are in `car-rental-flows` and the backend's `test/flow-checks.cjs`.

## Flow coverage

The backend flow checks cover authentication, server-calculated prices, dated availability, overlaps, coming-soon cars, decline and retry on the same booking, duplicate successful payment, ownership, cancellation, expired and legacy pending holds, closed booking transitions, profile validation, duplicate email, role/password injection, upload permissions, file signatures, size limits, and gallery/status persistence.

Six simultaneous overlapping reservations produce one booking. Four simultaneous successful payments on a pending booking produce one successful payment. These assertions use separate real HTTP requests against MongoDB transactions, rather than mocked transaction callbacks.

## Browser checks

Chrome automation exercised the actual frontend and a local Nest API:

- Login, HTTP-only cookie behavior, date/time search and UTC URL parameters.
- Declined demo payment, recovery using the original booking, confirmation and cancellation.
- Profile name/avatar save, success feedback and navbar avatar refresh.
- Admin upload, preview, cover selection, image removal, status save and dated-search exclusion.
- A 390px viewport for the profile flow, without horizontal overflow.
- Login/signup passwords start masked; pointer and keyboard controls reveal/hide the same value without submitting.

No browser runtime errors were observed in the complete journey. The full UI run used an isolated webpack development server because the existing development session initially failed to hydrate. The final source separately passed the default Turbopack production build. This does not establish that every pre-existing development-session cache issue is resolved.

Six additional browser scenarios used the saved Postman simulation as the upstream of real browser Axios requests and the Next proxy:

1. JSON 503 exhausted the single automatic retry, displayed an error, and recovered through the manual retry button.
2. Switching tabs while cached data was fresh did not add a request; a full page refresh made a new request.
3. HTML 502 displayed an error instead of leaving a loading skeleton.
4. Disconnecting during a request displayed offline feedback, disabled retry, and recovered on reconnect.
5. The server-rendered car error boundary retried the data request using Next 16's `unstable_retry`.
6. A 32-second delayed upstream timed out at the proxy; both permitted GET attempts ended after approximately 62 seconds with a retry control.

The simulation establishes frontend recovery from those modeled conditions. It does not predict Render's exact cold-start duration or error response.

## Provider and production boundaries

Payment-control follow-up: seven Chrome browser checks passed after adding the shared MM/YYYY dialog and masked CVV. They verify pointer/keyboard visibility toggles, missing-expiry validation before any request, scrollable lists, both invokers opening one dialog, Confirm/Cancel/Escape behavior, rapid reopening, Enter confirming the picker without submitting payment, clearing stale validation feedback, a centered 390px mobile layout, and a real local payment request containing the full four-digit year. The temporary booking was cancelled afterward. Frontend lint, TypeScript and production build passed again. The backend contract already requires `YYYY`; no payment API change was needed.

Real signed Cloudinary car/avatar uploads passed. The checks removed only their own test assets afterward. Separate deployed login/profile requests verified the supplied customer/admin accounts and roles without modifying production records. Their credentials and tokens are not stored in this repository.

Payments remain a demo. A live payment processor, refunds, Safari/Firefox, physical mobile devices and a deployed end-to-end release were not tested. Removed gallery references and replaced avatars retain their old Cloudinary assets; automatic storage cleanup is a later task.

## Before deployment

1. Review both uncommitted diffs and deploy the backend changes before the frontend uses the new profile/image endpoints.
2. Configure the three Cloudinary variables in the backend's Render environment; a local `.env` is not copied to Render.
3. Use MongoDB with transaction support. Existing Atlas replica sets support this; local verification uses a disposable replica set.
4. Build/deploy the frontend with the intended backend base URL, then repeat the booking/profile/admin walkthrough against that deployment using test data.

Repeatable backend commands, fixture safeguards and API details are in `car-rental-backend/docs/readiness.md`. The [implementation plan](implementation-plan.md) and [booking lifecycle](booking-lifecycle.md) describe the completed scope and state transitions.
