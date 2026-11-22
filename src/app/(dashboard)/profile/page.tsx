import { redirect } from "next/navigation";
import { Container } from "@/core/components/container.component";
import { getCurrentUser } from "@/features/auth/auth.service";
import { getBookings } from "@/features/bookings/booking.service";
import { ProfileCard } from "@/features/auth/profile-card.component";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { total: bookingCount } = await getBookings({ userId: user._id });

  return (
    <Container className="flex max-w-xl flex-col gap-6 py-12">
      <h1 className="text-2xl font-semibold text-foreground">Profile</h1>
      <ProfileCard user={user} bookingCount={bookingCount} />
    </Container>
  );
}
