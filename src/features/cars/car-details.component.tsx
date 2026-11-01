import { Armchair, CalendarDays, Cog, Fuel, Palette } from "lucide-react";
import type { Car } from "@/core/types/car.type";
import { FUEL_TYPE_OPTIONS, TRANSMISSION_OPTIONS } from "@/features/cars/car.constant";

interface CarDetailsProps {
  car: Car;
}

export function CarDetails({ car }: CarDetailsProps) {
  const details = [
    { label: "Transmission", value: TRANSMISSION_OPTIONS.find((option) => option.value === car.transmission)?.label ?? car.transmission, icon: Cog },
    { label: "Fuel type", value: FUEL_TYPE_OPTIONS.find((option) => option.value === car.fuelType)?.label ?? car.fuelType, icon: Fuel },
    { label: "Seats", value: `${car.seats} seats`, icon: Armchair },
    { label: "Color", value: car.color || "—", icon: Palette },
    { label: "Year", value: car.year, icon: CalendarDays },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-card border border-border p-6 sm:grid-cols-3">
      {details.map(({ label, value, icon: Icon }) => (
        <div key={label} className="grid min-w-0 grid-cols-[40px_minmax(0,1fr)] gap-x-3">
          <span className="row-span-2 flex size-10 items-center justify-center self-center rounded-full bg-surface text-muted-foreground" aria-hidden="true">
            <Icon className="size-4" />
          </span>
          <dt className="self-end text-xs leading-5 text-muted-foreground">{label}</dt>
          <dd className="text-sm leading-5 break-words text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
