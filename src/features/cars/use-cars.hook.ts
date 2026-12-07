"use client";

import { useQuery } from "@tanstack/react-query";
import { browserApiClient } from "@/core/services/browser-api-client.service";
import type { Car } from "@/core/types/car.type";
import { type ApiCar, toCar } from "@/features/cars/car.util";
import type { RentalPeriod } from "@/core/types/rental-period.type";
import { carsQueryKey } from "@/core/constants/query-key.constant";

async function fetchCars(rentalPeriod: RentalPeriod | null | undefined, signal: AbortSignal): Promise<Car[]> {
  const { data } = await browserApiClient.get<ApiCar[]>("/cars", { params: rentalPeriod ?? undefined, signal });
  return data.map(toCar);
}

export function useCars(rentalPeriod?: RentalPeriod | null) {
  return useQuery({
    queryKey: rentalPeriod ? [...carsQueryKey, rentalPeriod] : carsQueryKey,
    queryFn: ({ signal }) => fetchCars(rentalPeriod, signal),
    staleTime: 60_000,
    enabled: rentalPeriod !== null,
  });
}
