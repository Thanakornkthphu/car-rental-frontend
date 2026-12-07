import type { Booking, BookingStatus } from "@/core/types/booking.type";
import type { Car } from "@/core/types/car.type";

export function filterBookings(bookings: Booking[], cars: ReadonlyMap<string, Car | null>, search: string): Booking[] {
  const query = search.trim().toLowerCase();
  if (!query) return bookings;

  return bookings.filter((booking) => {
    const car = cars.get(booking.car);
    return `${booking._id} ${car?.brand ?? ""} ${car?.model ?? ""}`.toLowerCase().includes(query);
  });
}

export function getBookingsHref({ status, search, sort }: { status?: BookingStatus; search?: string; sort?: string }): string {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search?.trim()) params.set("search", search.trim());
  if (sort && sort !== "newest") params.set("sort", sort);
  return params.size ? `/bookings?${params}` : "/bookings";
}
