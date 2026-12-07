"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Car } from "@/core/types/car.type";
import { Card } from "@/core/components/card.component";
import { DateTimeInput } from "@/core/components/date-time-input.component";
import { Button } from "@/core/components/button.component";
import { calculateTotalPrice, countRentalDays, formatCurrencyTHB } from "@/core/utils/format.util";
import { isValidDateRange } from "@/core/utils/validation.util";
import type { RentalPeriod } from "@/core/types/rental-period.type";
import { formatLocalDateTime, toDateTimeLocal } from "@/core/utils/rental-period.util";
import { useCars } from "@/features/cars/use-cars.hook";

interface CarBookingWidgetProps {
  car: Car;
  isAuthenticated: boolean;
  rentalPeriod: RentalPeriod | null;
}

export function CarBookingWidget({ car, isAuthenticated, rentalPeriod }: CarBookingWidgetProps) {
  const router = useRouter();
  const [startDate, setStartDate] = useState(toDateTimeLocal(rentalPeriod?.startDate));
  const [endDate, setEndDate] = useState(toDateTimeLocal(rentalPeriod?.endDate));
  const [isEditingDates, setIsEditingDates] = useState(false);
  const today = `${toDateTimeLocal(new Date().toISOString()).slice(0, 10)}T00:00`;

  const isValid = isValidDateRange(startDate, endDate);
  const selectedPeriod = isValid ? {
    startDate: new Date(startDate).toISOString(),
    endDate: new Date(endDate).toISOString(),
  } : null;
  const { data, isPending, isFetching, isError, refetch } = useCars(selectedPeriod);
  const isAvailable = car.available && Boolean(data?.some((availableCar) => availableCar._id === car._id));
  const nights = isValid ? countRentalDays(startDate, endDate) : 0;
  const total = isValid ? calculateTotalPrice(car.pricePerDay, startDate, endDate) : 0;

  function handleBookNow() {
    if (!selectedPeriod || !isAvailable || isFetching || isError) return;
    if (!isAuthenticated) {
      const redirect = `/cars/${car._id}?${new URLSearchParams({ ...selectedPeriod })}`;
      router.push(`/login?${new URLSearchParams({ redirect })}`);
      return;
    }
    router.push(`/bookings/new?${new URLSearchParams({ carId: car._id, start: selectedPeriod.startDate, end: selectedPeriod.endDate })}`);
  }

  return (
    <Card padding="md" className="flex flex-col gap-4 bg-white! dark:bg-surface!">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">Details</h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 font-normal! text-brand!"
          testId={isEditingDates ? "car-booking-save-dates-button" : "car-booking-edit-dates-button"}
          aria-expanded={isEditingDates}
          aria-controls="car-booking-dates"
          disabled={isEditingDates && !isValid}
          onClick={() => setIsEditingDates((editing) => !editing)}
        >
          {isEditingDates ? "Save dates" : "Change Booking Date"}
        </Button>
      </div>
      {isEditingDates ? (
        <div id="car-booking-dates" className="grid grid-cols-1 gap-3">
          <DateTimeInput
            label="Pick-up date"
            placeholder="Select pick-up date"
            testId="car-booking-start-date-input"
            min={today}
            value={startDate}
            onChange={setStartDate}
          />
          <DateTimeInput
            label="Return date"
            placeholder="Select return date"
            testId="car-booking-end-date-input"
            min={startDate || today}
            value={endDate}
            onChange={setEndDate}
          />
        </div>
      ) : (
        <dl id="car-booking-dates" className="flex flex-col gap-4 text-sm">
          <div className="flex flex-col gap-1 border-b border-border pb-4">
            <dt className="text-muted-foreground">Pick-up date</dt>
            <dd className="font-medium text-foreground tabular-nums">{formatLocalDateTime(startDate) || <span className="text-red-600 dark:text-red-400">No date selected</span>}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Return date</dt>
            <dd className="font-medium text-foreground tabular-nums">{formatLocalDateTime(endDate) || <span className="text-red-600 dark:text-red-400">No date selected</span>}</dd>
          </div>
        </dl>
      )}
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        {isValid && (
          <h3 className="text-sm font-semibold text-foreground">
            Rental Price for {nights} {nights === 1 ? "day" : "days"}
          </h3>
        )}
        <p className="text-sm font-semibold text-foreground">
          {formatCurrencyTHB(car.pricePerDay)}
          <span className="text-sm font-normal text-muted-foreground"> / day</span>
        </p>
      </div>
      {startDate && endDate && !isValid && (
        <p className="text-sm text-red-500" data-testid="car-booking-date-error">
          Choose a pick-up date from today onwards and a later return date and time.
        </p>
      )}
      {isValid && (
        <dl className="flex items-center justify-between gap-4 border-t border-border pt-4 text-foreground">
          <dt className="text-sm font-semibold">Total</dt>
          <dd className="text-lg font-semibold tabular-nums">{formatCurrencyTHB(total)}</dd>
        </dl>
      )}
      {isValid && isError && (
        <div role="alert" className="flex flex-col gap-2 text-sm text-red-500">
          <p>Unable to check availability. Please try again.</p>
          <Button testId="car-booking-retry-button" variant="outline" onClick={() => refetch()}>Try again</Button>
        </div>
      )}
      {isValid && !isPending && !isFetching && !isError && !isAvailable && selectedPeriod && (
        <p role="status" className="text-sm text-muted-foreground">
          This car is unavailable for your selected dates.{" "}
          <Link href={`/cars?${new URLSearchParams({ ...selectedPeriod })}`} data-testid="car-booking-find-another-link" className="text-brand hover:underline">Find another car</Link>
        </p>
      )}
      <Button
        testId="car-booking-book-now-button"
        disabled={!isValid || !isAvailable || isFetching || isError}
        onClick={handleBookNow}
        className="w-full"
      >
        {isValid && (isPending || isFetching) ? "Checking availability…" : car.available ? "Book Now" : "Coming soon"}
      </Button>
    </Card>
  );
}
