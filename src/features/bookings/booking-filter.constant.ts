import type { BookingStatus } from "@/core/types/booking.type";

export const BOOKINGS_PAGE_SIZE = 10;

export const BOOKING_STATUS_OPTIONS: { label: string; value: BookingStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const BOOKING_SORT_OPTIONS = [
  { label: "Newest first", value: "newest", sortBy: "createdAt", sortOrder: "desc" },
  { label: "Oldest first", value: "oldest", sortBy: "createdAt", sortOrder: "asc" },
  { label: "Pick-up date: soonest", value: "pickup-asc", sortBy: "startDate", sortOrder: "asc" },
  { label: "Pick-up date: latest", value: "pickup-desc", sortBy: "startDate", sortOrder: "desc" },
  { label: "Total price: low to high", value: "price-asc", sortBy: "totalPrice", sortOrder: "asc" },
  { label: "Total price: high to low", value: "price-desc", sortBy: "totalPrice", sortOrder: "desc" },
] as const;
