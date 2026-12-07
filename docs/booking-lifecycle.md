# Booking and demo payment contract

- A pending booking holds its car for 15 minutes. `expiresAt` is returned as an ISO date. Legacy pending bookings use `createdAt + 15 minutes`.
- On the next availability, booking or payment request, elapsed holds become `cancelled`. Records are retained; no TTL deletion is used.
- Failed payments keep the same pending booking. Retry `POST /payment/pay` with its existing `bookingId`, or cancel it with `DELETE /booking/:bookingId`.
- An unknown payment outcome must be checked through the booking detail before retrying. Confirmed bookings cannot be paid again.
- Availability and booking creation share the inclusive overlap rule. Concurrent overlapping creates must produce exactly one booking.
- Prices are calculated on the server. Payments and booking confirmation are committed together.
- Car and booking transactions require a MongoDB replica set (Atlas supports transactions). The local test database runs as a disposable single-node replica set.
- Only pending/confirmed bookings can be cancelled. Completed/cancelled bookings cannot be reactivated by changing status.
- Payment remains simulated. This contract does not introduce a live payment gateway or refund processing.
