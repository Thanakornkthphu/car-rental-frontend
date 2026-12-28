import { redirect } from "next/navigation";
import { Container } from "@/core/components/container.component";
import { AdminBookingTable } from "@/features/bookings/admin-booking-table.component";
import { getBookings } from "@/features/bookings/booking.service";
import { getCarById } from "@/features/cars/car.service";
import { getCurrentUser, getUserById } from "@/features/auth/auth.service";
import { Pagination } from "@/core/components/pagination.component";

const PAGE_SIZE = 20;

export default async function AdminBookingsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const requestedPage = Number(pageParam);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const currentUser = await getCurrentUser();
  if (!currentUser?.isAdmin) redirect("/bookings");

  const { data: bookings, totalPages } = await getBookings({ page, limit: PAGE_SIZE });
  const cars = new Map(await Promise.all([...new Set(bookings.map((booking) => booking.car))].map(async (id) => [id, await getCarById(id)] as const)));
  const rows = await Promise.all(
    bookings.map(async (booking) => {
      const car = cars.get(booking.car);
      const user = await getUserById(booking.userId);
      return car && user ? { booking, car, user } : null;
    })
  );

  return (
    <Container className="flex flex-col gap-6 py-12">
      <h1 className="text-2xl font-semibold text-foreground">Manage Bookings</h1>
      <AdminBookingTable rows={rows.filter((row) => row !== null)} />
      <Pagination page={page} totalPages={totalPages} basePath="/admin/bookings" testId="admin-bookings-pagination" />
    </Container>
  );
}
