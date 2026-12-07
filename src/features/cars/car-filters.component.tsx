"use client";

import Link from "next/link";
import type { CarSearchParams } from "@/core/types/car.type";
import { CAR_SORT_OPTIONS, FUEL_TYPE_OPTIONS, TRANSMISSION_OPTIONS } from "@/features/cars/car.constant";
import { useCars } from "@/features/cars/use-cars.hook";
import { Select } from "@/core/components/select.component";
import { Input } from "@/core/components/input.component";
import { Button } from "@/core/components/button.component";
import { Card } from "@/core/components/card.component";
import type { RentalPeriod } from "@/core/types/rental-period.type";

interface CarFiltersProps {
  filters: CarSearchParams;
  rentalPeriod?: RentalPeriod;
}

export function CarFilters({ filters, rentalPeriod }: CarFiltersProps) {
  const { data } = useCars(rentalPeriod);
  const brands = [...new Set([...(data ?? []).map(car => car.brand), ...(filters.brand ? [filters.brand] : [])])].sort();
  const brandOptions = brands.map((brand) => ({ label: brand, value: brand }));

  return (
    <Card padding="md">
      <form key={JSON.stringify([filters, rentalPeriod])} method="get" data-testid="car-filters-form" className="flex flex-col gap-4">
        {rentalPeriod && <>
          <input type="hidden" name="startDate" value={rentalPeriod.startDate} data-testid="car-filter-start-date-input" />
          <input type="hidden" name="endDate" value={rentalPeriod.endDate} data-testid="car-filter-end-date-input" />
        </>}
        <Select
          label="Brand"
          name="brand"
          testId="car-filter-brand-select"
          options={brandOptions}
          placeholder="All brands"
          defaultValue={filters.brand ?? ""}
        />
        <Select
          label="Transmission"
          name="transmission"
          testId="car-filter-transmission-select"
          options={TRANSMISSION_OPTIONS}
          placeholder="Any"
          defaultValue={filters.transmission ?? ""}
        />
        <Select
          label="Fuel type"
          name="fuelType"
          testId="car-filter-fuel-type-select"
          options={FUEL_TYPE_OPTIONS}
          placeholder="Any"
          defaultValue={filters.fuelType ?? ""}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Min price/day"
            name="minPrice"
            type="number"
            min={0}
            testId="car-filter-min-price-input"
            defaultValue={filters.minPrice ?? ""}
          />
          <Input
            label="Max price/day"
            name="maxPrice"
            type="number"
            min={0}
            testId="car-filter-max-price-input"
            defaultValue={filters.maxPrice ?? ""}
          />
        </div>
        <Select
          label="Sort by"
          name="sort"
          testId="car-filter-sort-select"
          options={CAR_SORT_OPTIONS}
          placeholder="Newest"
          defaultValue={filters.sort ?? ""}
        />
        <div className="flex gap-2">
          <Button testId="car-filter-apply-button" type="submit" className="flex-1">
            Apply Filters
          </Button>
          <Link
            href={rentalPeriod ? `/cars?${new URLSearchParams({ ...rentalPeriod })}` : "/cars"}
            data-testid="car-filter-clear-link"
            className="flex h-10 items-center justify-center rounded-button border border-border px-4 text-sm font-medium text-foreground hover:bg-background"
          >
            Clear
          </Link>
        </div>
      </form>
    </Card>
  );
}
