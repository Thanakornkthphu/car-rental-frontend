"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Card } from "@/core/components/card.component";
import { DateTimeInput } from "@/core/components/date-time-input.component";
import { Button } from "@/core/components/button.component";
import type { RentalPeriod } from "@/core/types/rental-period.type";
import { toDateTimeLocal } from "@/core/utils/rental-period.util";
import { isValidDateRange } from "@/core/utils/validation.util";
import { cn } from "@/core/utils/cn.util";

interface CarSearchFormProps {
  rentalPeriod?: RentalPeriod | null;
  className?: string;
}

export function CarSearchForm({ rentalPeriod, className }: CarSearchFormProps) {
  const router = useRouter();
  const [startDate, setStartDate] = useState(toDateTimeLocal(rentalPeriod?.startDate));
  const [endDate, setEndDate] = useState(toDateTimeLocal(rentalPeriod?.endDate));
  const [error, setError] = useState<string | null>(null);
  const today = `${toDateTimeLocal(new Date().toISOString()).slice(0, 10)}T00:00`;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidDateRange(startDate, endDate)) {
      setError("Choose a pick-up date from today onwards and a later return date and time.");
      return;
    }
    setError(null);
    const params = new URLSearchParams({
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
    });
    router.push(`/cars?${params}`);
  }

  return (
    <Card className={cn("w-full bg-background text-left dark:bg-surface", className)}>
      <form onSubmit={handleSubmit} data-testid="car-search-form" className="flex flex-col gap-3">
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto]">
          <DateTimeInput
            label="Pick-up date & time"
            placeholder="Select pick-up date"
            testId="car-search-start-date-input"
            min={today}
            value={startDate}
            onChange={(value) => { setStartDate(value); setError(null); }}
            required
          />
          <ArrowRight className="mb-3 hidden size-4 text-muted-foreground md:block" aria-hidden="true" />
          <DateTimeInput
            label="Return date & time"
            placeholder="Select return date"
            testId="car-search-end-date-input"
            min={startDate || today}
            value={endDate}
            onChange={(value) => { setEndDate(value); setError(null); }}
            required
          />
          <Button type="submit" testId="car-search-submit-button" className="w-full md:w-auto">
            <Search className="size-4" aria-hidden="true" />
            Search cars
          </Button>
        </div>
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
      </form>
    </Card>
  );
}
