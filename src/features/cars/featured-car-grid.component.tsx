"use client";

import { CarCardSkeleton } from "@/features/cars/car-card-skeleton.component";
import { CarGrid } from "@/features/cars/car-grid.component";
import { useCars } from "@/features/cars/use-cars.hook";
import { QueryRetry } from "@/core/components/query-retry.component";
import { useOnline } from "@/core/hooks/use-online.hook";

export function FeaturedCarGrid() {
  const { data, isPending, isError, isPaused, refetch } = useCars();
  const isOffline = !useOnline() || isPaused;

  if (!data && (isOffline || isError)) return <QueryRetry isOffline={isOffline} onRetry={() => void refetch()} testId="popular-cars-retry-button" />;

  if (isPending) return <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <CarCardSkeleton key={index} />)}</div>;
  if (!data) return null;

  return <>
    {(isOffline || isError) && <QueryRetry isOffline={isOffline} onRetry={() => void refetch()} testId="popular-cars-retry-button" />}
    <CarGrid variant="preview" cars={data.filter((car) => car.available).toSorted((a, b) => a.pricePerDay - b.pricePerDay).slice(0, 6)} />
  </>;
}
