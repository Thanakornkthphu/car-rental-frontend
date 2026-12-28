"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { Card } from "@/core/components/card.component";
import { Input } from "@/core/components/input.component";
import { Button } from "@/core/components/button.component";
import { createBookingAction } from "@/features/bookings/booking.action";
import { formatCurrencyTHB, formatDateTime } from "@/core/utils/format.util";
import { getBookingSecondsLeft } from "./booking-expiry.util";
import { carsQueryKey } from "@/core/constants/query-key.constant";
import { PaymentExpiryPicker } from "@/features/bookings/payment-expiry-picker.component";
import { CARD_BRANDS, getCardBrand } from "@/features/bookings/card-brand.util";
import { CardBrandIcon } from "@/features/bookings/card-brand-icon.component";

interface BookingFormProps {
  bookingId?: string;
  expiresAt?: string;
  carId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
}

const EMPTY_PAYMENT = { cardNumber: "", cardHolder: "", expiryMonth: "", expiryYear: "", cvv: "" };

export function BookingForm({ carId, startDate, endDate, totalPrice, bookingId: initialBookingId, expiresAt: initialExpiresAt }: BookingFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [payment, setPayment] = useState(EMPTY_PAYMENT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState(initialBookingId);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const isExpired = secondsLeft === 0;
  const cardBrand = getCardBrand(payment.cardNumber);

  useEffect(() => {
    if (!expiresAt || !Number.isFinite(Date.parse(expiresAt))) return;
    const timer = window.setInterval(() => {
      const remaining = getBookingSecondsLeft(expiresAt, Date.now());
      setSecondsLeft(remaining);
      if (remaining === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  useEffect(() => {
    if (!isExpired) return;
    void queryClient.invalidateQueries({ queryKey: carsQueryKey });
    router.refresh();
  }, [isExpired, queryClient, router]);

  function updateField<K extends keyof typeof EMPTY_PAYMENT>(key: K, value: string) {
    setPayment((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (isExpired || submitting) return;
    if (!payment.expiryMonth || !payment.expiryYear) {
      setError("Please choose your card's expiry month and year.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await createBookingAction({ bookingId, carId, startDate, endDate, ...payment });
      void queryClient.invalidateQueries({ queryKey: carsQueryKey });
      if (!result.success) {
        setError(result.error);
        if (result.bookingId) setBookingId(result.bookingId);
        if (result.expiresAt) setExpiresAt(result.expiresAt);
        return;
      }
      router.push(`/bookings/${result.data.bookingId}/confirmation`);
    } catch {
      setError("We could not confirm the payment result. Check My Bookings before trying again.");
    } finally {
      setSubmitting(false);
      setPayment((current) => ({ ...current, cvv: "" }));
    }
  }

  return (
    <Card padding="md">
      <form onSubmit={handleSubmit} data-testid="booking-payment-form" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CreditCard className="size-4" aria-hidden="true" />
            Payment details
          </div>
          <div role="group" aria-label="Accepted card brands" className="ml-auto flex shrink-0 items-center gap-1.5">
            {Object.values(CARD_BRANDS).map((brand) => (
              <CardBrandIcon key={brand.name} brand={brand} />
            ))}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Demo payment only. Use 4111111111111111 to succeed, or 4000000000000002 to try a declined payment. No real charge. Pending bookings are held for 15 minutes.</p>
        {expiresAt && Number.isFinite(Date.parse(expiresAt)) && (
          <p className="text-sm text-muted-foreground">
            Payment due by <time dateTime={expiresAt}>{formatDateTime(expiresAt)} (TH)</time>
            {secondsLeft !== null && !isExpired && <span role="timer" aria-live="off" className="ml-2 tabular-nums">({Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")} remaining)</span>}
          </p>
        )}
        {isExpired && <p role="alert" className="text-sm text-red-600">This booking has expired. <Link href="/cars" data-testid="payment-expired-search-link" className="underline">Search for an available car</Link>.</p>}
        <div className="relative">
          <Input
            label="Card number"
            testId="payment-card-number-input"
            autoComplete="cc-number"
            inputMode="numeric"
            maxLength={16}
            className="pr-16"
            value={payment.cardNumber}
            onChange={(event) => updateField("cardNumber", event.target.value.replace(/\D/g, ""))}
            required
          />
          {cardBrand && (
            <CardBrandIcon brand={cardBrand} className="pointer-events-none absolute right-3 bottom-2.5" />
          )}
        </div>
        <Input
          label="Cardholder name"
          testId="payment-card-holder-input"
          autoComplete="cc-name"
          value={payment.cardHolder}
          onChange={(event) => updateField("cardHolder", event.target.value)}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <PaymentExpiryPicker
            month={payment.expiryMonth}
            year={payment.expiryYear}
            disabled={submitting}
            onChange={(expiryMonth, expiryYear) => {
              setPayment((current) => ({ ...current, expiryMonth, expiryYear }));
              setError(null);
            }}
          />
          <Input
            label="CVV"
            type="password"
            testId="payment-cvv-input"
            autoComplete="cc-csc"
            inputMode="numeric"
            maxLength={4}
            value={payment.cvv}
            onChange={(event) => updateField("cvv", event.target.value.replace(/\D/g, ""))}
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-500" data-testid="booking-payment-error">
            {error}
          </p>
        )}
        <Button testId="booking-payment-submit-button" type="submit" loading={submitting} disabled={isExpired} className="w-full">
          {bookingId ? "Retry payment" : "Confirm & Pay"} {formatCurrencyTHB(totalPrice)}
        </Button>
        {error && <Link href={bookingId ? `/bookings/${bookingId}` : "/bookings"} data-testid="payment-review-booking-link" className="text-center text-sm text-brand">{bookingId ? "View or cancel this booking" : "Check My Bookings"}</Link>}
      </form>
    </Card>
  );
}
