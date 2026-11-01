import { notFound } from "next/navigation";
import { Container } from "@/core/components/container.component";
import { Badge } from "@/core/components/badge.component";
import { CarDetails } from "@/features/cars/car-details.component";
import { CarImageGallery } from "@/features/cars/car-image-gallery.component";
import { CarBookingWidget } from "@/features/cars/car-booking-widget.component";
import { getCarById } from "@/features/cars/car.service";
import { getCurrentUser } from "@/features/auth/auth.service";
import { getCarImages } from "@/features/cars/car.util";
import { parseRentalPeriod } from "@/core/utils/rental-period.util";

interface CarDetailPageProps {
  params: Promise<{ carId: string }>;
  searchParams: Promise<{ startDate?: string | string[]; endDate?: string | string[] }>;
}

export default async function CarDetailPage({ params, searchParams }: CarDetailPageProps) {
  const { carId } = await params;
  const { startDate, endDate } = await searchParams;
  const rentalPeriod = parseRentalPeriod(startDate, endDate);
  const car = await getCarById(carId);
  if (!car) notFound();

  const user = await getCurrentUser();

  return (
    <Container className="grid grid-cols-1 gap-10 py-12 lg:grid-cols-[minmax(0,auto)_360px] lg:justify-start">
      <div className="flex w-[600px] min-w-0 max-w-full flex-col gap-6">
        <div className="relative w-full">
          <CarImageGallery images={getCarImages(car)} alt={`${car.brand} ${car.model}`} />
          {!car.available && (
            <Badge color="neutral" className="absolute right-4 top-4">
              Unavailable
            </Badge>
          )}
        </div>
        <h1 className="text-2xl font-semibold text-foreground">
          {car.brand} {car.model} <span className="font-normal text-muted-foreground">({car.year})</span>
        </h1>
        <CarDetails car={car} />
      </div>
      <div>
        <CarBookingWidget key={`${car._id}-${rentalPeriod?.startDate}-${rentalPeriod?.endDate}`} car={car} isAuthenticated={Boolean(user)} rentalPeriod={rentalPeriod} />
      </div>
    </Container>
  );
}
