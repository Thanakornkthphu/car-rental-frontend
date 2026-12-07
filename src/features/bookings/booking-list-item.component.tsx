import Link from "next/link";
import Image from "next/image";
import { CalendarDays, CarFront, Clock } from "lucide-react";
import type { Booking } from "@/core/types/booking.type";
import type { Car } from "@/core/types/car.type";
import { Card } from "@/core/components/card.component";
import { StatusPill } from "@/features/bookings/status-pill.component";
import { formatCurrencyTHB, formatDate, formatTime } from "@/core/utils/format.util";

interface BookingListItemProps {
  booking: Booking;
  car: Car;
}

export function BookingListItem({ booking, car }: BookingListItemProps) {
  const image = car.image || car.images[0];

  return (
    <Link href={`/bookings/${booking._id}`} data-testid={`booking-list-item-${booking._id}-link`} className="block">
      <Card padding="md" className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-2 bg-background! transition-colors hover:border-brand sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-6">
        <div className="relative row-span-2 flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-button-full bg-border/40 sm:row-span-1 sm:h-28 sm:w-40">
          {image ? (
            <Image src={image} alt={`${car.brand} ${car.model}`} fill sizes="(min-width: 640px) 160px, 96px" className="object-cover" />
          ) : (
            <CarFront className="size-6 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <p className="font-medium text-foreground sm:text-lg">
            {car.brand} {car.model}
          </p>
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              <time dateTime={booking.startDate}>{formatTime(booking.startDate)}</time>
              {" – "}
              <time dateTime={booking.endDate}>{formatTime(booking.endDate)}</time>
            </p>
          </div>
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              <time dateTime={booking.startDate}>{formatDate(booking.startDate)}</time>
              {" – "}
              <time dateTime={booking.endDate}>{formatDate(booking.endDate)}</time>
            </p>
          </div>
        </div>
        <div className="col-start-2 flex items-center justify-between gap-2 sm:col-auto sm:flex-col sm:items-end sm:gap-1">
          <StatusPill status={booking.status} />
          <p className="text-sm font-semibold text-foreground sm:text-base">{formatCurrencyTHB(booking.totalPrice)}</p>
        </div>
      </Card>
    </Link>
  );
}
