"use client";

import type { CarSearchParams } from "@/core/types/car.type";
import { CarCardSkeleton } from "@/features/cars/car-card-skeleton.component";
import { CarGrid } from "@/features/cars/car-grid.component";
import { filterCars } from "@/features/cars/car.util";
import { useCars } from "@/features/cars/use-cars.hook";
import type { RentalPeriod } from "@/core/types/rental-period.type";
import { QueryRetry } from "@/core/components/query-retry.component";
import { useOnline } from "@/core/hooks/use-online.hook";

interface CarQueryGridProps {
  filters: CarSearchParams;
  rentalPeriod?: RentalPeriod;
}

export function CarQueryGrid({ filters, rentalPeriod }: CarQueryGridProps) {
  const { data, isPending, isError, isPaused, refetch } = useCars(rentalPeriod);
  const isOffline = !useOnline() || isPaused;

  if (!data && (isOffline || isError)) return <QueryRetry isOffline={isOffline} onRetry={() => void refetch()} testId="cars-retry-button" />;

  if (isPending) return <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <CarCardSkeleton key={index} />)}</div>;
  if (!data) return null;

  return <>
    {(isOffline || isError) && <QueryRetry isOffline={isOffline} onRetry={() => void refetch()} testId="cars-retry-button" />}
    <CarGrid cars={filterCars(data, filters)} rentalPeriod={rentalPeriod} />
  </>;
}
