import { ApiError, apiFetch } from "@/core/services/api.service";
import type { Booking, BookingSearchParams, BookingStatus, CreateBookingInput } from "@/core/types/booking.type";
import type { Paginated } from "@/core/types/pagination.type";

interface ApiBooking {
  _id?: string;
  id?: string;
  user?: string | { _id?: string; id?: string };
  car: string | { _id?: string; id?: string };
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: BookingStatus;
  expiresAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface BookingsResponse {
  data: ApiBooking[];
  meta: { total: number; page: string | number; totalPages: number; searchApplied?: boolean };
}

function toId(value: string | { _id?: string; id?: string }): string {
  return typeof value === "string" ? value : value._id ?? value.id ?? "";
}

function toBooking(booking: ApiBooking): Booking {
  return {
    _id: booking._id ?? booking.id ?? "",
    car: toId(booking.car),
    userId: booking.user ? toId(booking.user) : "",
    startDate: booking.startDate,
    endDate: booking.endDate,
    totalPrice: booking.totalPrice,
    status: booking.status,
    expiresAt: booking.expiresAt,
    createdAt: booking.createdAt ?? "",
    updatedAt: booking.updatedAt ?? "",
  };
}

export async function getBookings(filters: BookingSearchParams & { userId?: string } = {}): Promise<Paginated<Booking> & { searchApplied?: boolean }> {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.status) params.set("status", filters.status);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  const response = await apiFetch<BookingsResponse>(`/booking${params.size ? `?${params}` : ""}`);
  return {
    data: response.data.map(toBooking),
    total: response.meta.total,
    page: Number(response.meta.page),
    totalPages: Math.max(response.meta.totalPages, 1),
    searchApplied: response.meta.searchApplied,
  };
}

export async function getAllBookings(filters: Omit<BookingSearchParams, "page" | "limit"> & { userId?: string } = {}): Promise<Booking[]> {
  // shortcut: Read all pages only for older deployments; remove after every backend returns searchApplied.
  const SEARCH_BATCH_SIZE = 100;
  const firstPage = await getBookings({ ...filters, page: 1, limit: SEARCH_BATCH_SIZE });
  const bookings = [...firstPage.data];
  for (let page = 2; page <= firstPage.totalPages; page++) {
    const result = await getBookings({ ...filters, page, limit: SEARCH_BATCH_SIZE });
    bookings.push(...result.data);
  }
  return bookings;
}

export async function getBookingById(id: string): Promise<Booking | null> {
  try {
    return toBooking(await apiFetch<ApiBooking>(`/booking/${id}`));
  } catch (error) {
    if (error instanceof ApiError && [401, 403, 404].includes(error.status ?? 0)) return null;
    throw error;
  }
}

export async function createBooking(input: Pick<CreateBookingInput, "car" | "startDate" | "endDate">): Promise<Booking> {
  const response = await apiFetch<{ booking: ApiBooking }>("/booking", {
    method: "POST",
    data: { car: input.car, startDate: new Date(input.startDate).toISOString(), endDate: new Date(input.endDate).toISOString() },
  });
  return toBooking(response.booking);
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<Booking> {
  const response = await apiFetch<{ booking: ApiBooking }>(`/booking/${id}`, {
    method: "PATCH",
    data: { status },
  });
  return toBooking(response.booking);
}

export async function deleteBooking(id: string): Promise<void> {
  await apiFetch(`/booking/${id}`, { method: "DELETE" });
}
