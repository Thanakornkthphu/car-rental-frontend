import Link from "next/link";
import { Container } from "@/core/components/container.component";
import { Pagination } from "@/core/components/pagination.component";
import { EmptyState } from "@/core/components/empty-state.component";
import { BookingListItem } from "@/features/bookings/booking-list-item.component";
import { getAllBookings, getBookings } from "@/features/bookings/booking.service";
import { BookingFilters } from "@/features/bookings/booking-filters.component";
import { BOOKING_SORT_OPTIONS, BOOKING_STATUS_OPTIONS, BOOKINGS_PAGE_SIZE } from "@/features/bookings/booking-filter.constant";
import { filterBookings, getBookingsHref } from "@/features/bookings/booking-filter.util";
import { getCarById } from "@/features/cars/car.service";
import { getCurrentUser } from "@/features/auth/auth.service";
import { cn } from "@/core/utils/cn.util";

interface MyBookingsPageProps {
  searchParams: Promise<{ status?: string | string[]; page?: string | string[]; search?: string | string[]; sort?: string | string[] }>;
}

export default async function MyBookingsPage({ searchParams }: MyBookingsPageProps) {
  const params = await searchParams;
  const status = BOOKING_STATUS_OPTIONS.find((option) => option.value === params.status)?.value || undefined;
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const sort = BOOKING_SORT_OPTIONS.find((option) => option.value === params.sort) ?? BOOKING_SORT_OPTIONS[0];
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const user = await getCurrentUser();
  const filters = { userId: user?._id, status, sortBy: sort.sortBy, sortOrder: sort.sortOrder };
  const result = await getBookings({ ...filters, search, page, limit: BOOKINGS_PAGE_SIZE });
  const legacySearch = Boolean(search && !result.searchApplied);
  if (legacySearch) result.data = await getAllBookings(filters);
  const carIds = [...new Set(result.data.map((booking) => booking.car))];
  const cars = new Map(await Promise.all(carIds.map(async (id) => [id, await getCarById(id)] as const)));
  const matches = legacySearch ? filterBookings(result.data, cars, search) : result.data;
  const totalPages = legacySearch ? Math.max(1, Math.ceil(matches.length / BOOKINGS_PAGE_SIZE)) : result.totalPages;
  const currentPage = legacySearch ? Math.min(page, totalPages) : page;
  const bookings = legacySearch ? matches.slice((currentPage - 1) * BOOKINGS_PAGE_SIZE, currentPage * BOOKINGS_PAGE_SIZE) : matches;
  const hasFilters = Boolean(status || search);

  return (
    <Container className="flex flex-col gap-6 py-12">
      <h1 className="text-2xl font-semibold text-foreground">My Bookings</h1>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Booking status" className="flex flex-wrap items-center gap-1" data-testid="booking-status-tabs">
          {BOOKING_STATUS_OPTIONS.map((tab) => (
            <Link
              key={tab.label}
              href={getBookingsHref({ status: tab.value || undefined, search, sort: sort.value })}
              data-testid={`booking-status-tab-${tab.value || "all"}-link`}
              aria-current={(status ?? "") === tab.value ? "page" : undefined}
              className={cn(
                "inline-flex min-h-9 items-center rounded-button px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                (status ?? "") === tab.value ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : "text-muted-foreground hover:bg-surface hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        <BookingFilters key={`${status ?? "all"}-${search}-${sort.value}`} status={status} search={search} sort={sort.value} />
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No bookings found" : "No bookings yet"}
          description={hasFilters ? "Try another car name or booking ID, or clear your filters." : "Browse the fleet to make your first booking."}
          actionHref={hasFilters ? "/bookings" : "/cars"}
          actionLabel={hasFilters ? "Clear search and filters" : "View all cars"}
          testId="my-bookings-empty-state"
        />
      ) : (
        <div className="flex flex-col gap-4">
          {bookings.map((booking) => {
            const car = cars.get(booking.car);
            if (!car) return null;
            return <BookingListItem key={booking._id} booking={booking} car={car} />;
          })}
        </div>
      )}

      <Pagination page={currentPage} totalPages={totalPages} basePath="/bookings" searchParams={{ status, search: search || undefined, sort: sort.value }} testId="my-bookings-pagination" />
    </Container>
  );
}
