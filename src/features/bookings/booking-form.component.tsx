"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { Card } from "@/core/components/card.component";
import { Input } from "@/core/components/input.component";
import { Button } from "@/core/components/button.component";
import { createBookingAction } from "@/features/bookings/booking.action";
import { formatCurrencyTHB } from "@/core/utils/format.util";
import { carsQueryKey } from "@/core/constants/query-key.constant";
import { PaymentExpiryPicker } from "@/features/bookings/payment-expiry-picker.component";
import { CARD_BRANDS, getCardBrand } from "@/features/bookings/card-brand.util";
import { CardBrandIcon } from "@/features/bookings/card-brand-icon.component";

interface BookingFormProps {
  bookingId?: string;
  carId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
}

const EMPTY_PAYMENT = { cardNumber: "", cardHolder: "", expiryMonth: "", expiryYear: "", cvv: "" };

export function BookingForm({ carId, startDate, endDate, totalPrice, bookingId: initialBookingId }: BookingFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [payment, setPayment] = useState(EMPTY_PAYMENT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState(initialBookingId);
  const cardBrand = getCardBrand(payment.cardNumber);

  function updateField<K extends keyof typeof EMPTY_PAYMENT>(key: K, value: string) {
    setPayment((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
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
        <Button testId="booking-payment-submit-button" type="submit" loading={submitting} className="w-full">
          {bookingId ? "Retry payment" : "Confirm & Pay"} {formatCurrencyTHB(totalPrice)}
        </Button>
        {error && <Link href={bookingId ? `/bookings/${bookingId}` : "/bookings"} data-testid="payment-review-booking-link" className="text-center text-sm text-brand">{bookingId ? "View or cancel this booking" : "Check My Bookings"}</Link>}
      </form>
    </Card>
  );
}
