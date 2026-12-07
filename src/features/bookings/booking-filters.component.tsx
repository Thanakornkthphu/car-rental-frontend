"use client";

import { useState } from "react";
import Link from "next/link";
import { ListFilter, Search } from "lucide-react";
import type { BookingStatus } from "@/core/types/booking.type";
import { Button, buttonVariants } from "@/core/components/button.component";
import { Modal } from "@/core/components/modal.component";
import { Select } from "@/core/components/select.component";
import { BOOKING_SORT_OPTIONS, BOOKING_STATUS_OPTIONS } from "./booking-filter.constant";
import { getBookingsHref } from "./booking-filter.util";

interface BookingFiltersProps {
  status?: BookingStatus;
  search: string;
  sort: string;
}

export function BookingFilters({ status, search, sort }: BookingFiltersProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(search);

  return (
    <>
      <search aria-label="Search and filter bookings" className="flex w-full items-center gap-2 sm:w-auto">
        <form
          key={search}
          action="/bookings"
          method="get"
          aria-labelledby="booking-search-label"
          data-testid="booking-search-form"
          className="relative min-w-0 flex-1 sm:w-64"
        >
          <label id="booking-search-label" htmlFor="booking-search-input" className="sr-only">Search by car name or booking ID</label>
          <input type="hidden" name="status" value={status ?? ""} />
          <input type="hidden" name="sort" value={sort} />
          <input
            id="booking-search-input"
            data-testid="booking-search-input"
            type="search"
            name="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            className="h-9 w-full rounded-button border border-border bg-background py-2 pr-3 pl-9 text-base text-foreground outline-none focus:border-brand sm:text-sm pointer-coarse:h-12 pointer-coarse:pl-12"
          />
          <button
            type="submit"
            data-testid="booking-search-submit-button"
            aria-label="Search bookings"
            className="absolute inset-y-0 left-0 flex w-9 items-center justify-center rounded-button text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:w-12"
          >
            <Search className="size-4" aria-hidden="true" />
          </button>
        </form>
        <Button
          type="button"
          variant="outline"
          size="sm"
          testId="booking-filters-open-button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="booking-filters-dialog"
          className="h-9! pointer-coarse:h-12!"
          onClick={() => setOpen(true)}
        >
          <ListFilter className="size-4" aria-hidden="true" />
          Filter
        </Button>
      </search>

      <Modal open={open} onClose={() => setOpen(false)} title="Filter bookings" testId="booking-filters-dialog">
        <form
          key={`${status ?? "all"}-${sort}`}
          action="/bookings"
          method="get"
          aria-labelledby="booking-filters-dialog-title"
          data-testid="booking-filters-form"
          className="flex flex-col gap-4"
          onSubmit={() => setOpen(false)}
        >
          <input type="hidden" name="search" value={query} />
          <Select label="Status" name="status" defaultValue={status ?? ""} options={BOOKING_STATUS_OPTIONS} testId="booking-filters-status-select" />
          <Select label="Sort by" name="sort" defaultValue={sort} options={[...BOOKING_SORT_OPTIONS]} testId="booking-filters-sort-select" />
          <div className="flex items-center justify-between gap-3 pt-2">
            <Link
              href={getBookingsHref({ search: query })}
              data-testid="booking-filters-clear-link"
              className={buttonVariants("ghost")}
              onClick={() => setOpen(false)}
            >
              Clear filters
            </Link>
            <Button type="submit" testId="booking-filters-apply-button">Apply filters</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
