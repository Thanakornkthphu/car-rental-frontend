import type { Car } from "@/core/types/car.type";
import { CarCard } from "@/features/cars/car-card.component";
import { EmptyState } from "@/core/components/empty-state.component";
import type { RentalPeriod } from "@/core/types/rental-period.type";

interface CarGridProps {
  cars: Car[];
  rentalPeriod?: RentalPeriod;
  variant?: "interactive" | "preview";
}

export function CarGrid({ cars, rentalPeriod, variant }: CarGridProps) {
  if (cars.length === 0) {
    return (
      <EmptyState
        title={rentalPeriod ? "No available cars match your search" : "No cars match your filters"}
        description={rentalPeriod ? "Try different dates or clear your car filters." : "Try widening your search or clearing filters."}
        actionHref={rentalPeriod ? `/cars?${new URLSearchParams({ ...rentalPeriod })}` : "/cars"}
        actionLabel="Clear filters"
        testId="car-grid-empty-state"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {cars.map((car) => (
        <CarCard key={car._id} car={car} rentalPeriod={rentalPeriod} variant={variant} />
      ))}
    </div>
  );
}
