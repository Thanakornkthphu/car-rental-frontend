import type { CarSearchParams, Transmission, FuelType } from "@/core/types/car.type";
import { Container } from "@/core/components/container.component";
import { CarFilters } from "@/features/cars/car-filters.component";
import { CarQueryGrid } from "@/features/cars/car-query-grid.component";
import { CarSearchForm } from "@/features/cars/car-search-form.component";
import { parseRentalPeriod } from "@/core/utils/rental-period.util";

interface CarsPageProps {
  searchParams: Promise<{
    brand?: string;
    transmission?: string;
    fuelType?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    startDate?: string | string[];
    endDate?: string | string[];
  }>;
}

export default async function CarsPage({ searchParams }: CarsPageProps) {
  const params = await searchParams;
  const rentalPeriod = parseRentalPeriod(params.startDate, params.endDate);
  const hasInvalidPeriod = (params.startDate !== undefined || params.endDate !== undefined) && !rentalPeriod;
  const filters: CarSearchParams = {
    brand: params.brand || undefined,
    transmission: (params.transmission as Transmission) || undefined,
    fuelType: (params.fuelType as FuelType) || undefined,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    sort: params.sort === "price-asc" || params.sort === "price-desc" ? params.sort : undefined,
  };

  return (
    <Container className="flex flex-col gap-8 py-12">
      <h1 className="text-2xl font-semibold text-foreground">{rentalPeriod ? "Available cars" : "View all cars"}</h1>
      <CarSearchForm key={`${rentalPeriod?.startDate}-${rentalPeriod?.endDate}`} rentalPeriod={rentalPeriod} />
      {hasInvalidPeriod ? (
        <p role="alert" className="text-sm text-red-500">Choose a valid pick-up and return date and time to search for available cars.</p>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
          <CarFilters filters={filters} rentalPeriod={rentalPeriod ?? undefined} />
          <CarQueryGrid filters={filters} rentalPeriod={rentalPeriod ?? undefined} />
        </div>
      )}
    </Container>
  );
}
