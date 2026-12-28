"use server";

import { revalidatePath } from "next/cache";
import type { BookingStatus } from "@/core/types/booking.type";
import { isValidDateRange } from "@/core/utils/validation.util";
import { getCarById } from "@/features/cars/car.service";
import { createBooking, deleteBooking, getBookingById, updateBookingStatus } from "@/features/bookings/booking.service";
import { recordPayment } from "@/features/bookings/payment.service";
import { getCurrentUser } from "@/features/auth/auth.service";

type ActionResult<T = undefined> = { success: true; data: T } | { success: false; error: string; bookingId?: string; expiresAt?: string };

function revalidateBookingPaths() {
  revalidatePath("/bookings");
  revalidatePath("/admin/bookings");
}

interface CreateBookingParams {
  bookingId?: string;
  carId: string;
  startDate: string;
  endDate: string;
  cardNumber: string;
  cardHolder: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
}

export async function createBookingAction(params: CreateBookingParams): Promise<ActionResult<{ bookingId: string }>> {
  let bookingId = params.bookingId;
  let expiresAt: string | undefined;
  try {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Please log in to book a car." };

  if (!isValidDateRange(params.startDate, params.endDate)) {
    return { success: false, error: "Please choose a valid date range." };
  }

  const rawCardNumber = params.cardNumber.replace(/\s/g, "");
  if (rawCardNumber.length !== 16 || params.cvv.length < 3 || !params.cardHolder.trim()) {
    return { success: false, error: "Please check your payment details." };
  }

    if (bookingId) {
      const booking = await getBookingById(bookingId);
      if (!booking || booking.userId !== user._id) return { success: false, error: "Booking not found." };
      expiresAt = booking.expiresAt;
      if (booking.status === "confirmed") return { success: true, data: { bookingId } };
      if (booking.status !== "pending") return { success: false, error: "This booking is closed. Please search for a car again.", bookingId };
    } else {
      const car = await getCarById(params.carId);
      if (!car || !car.available) return { success: false, error: "This car is no longer available." };
      const booking = await createBooking({
      car: params.carId,
      startDate: params.startDate,
      endDate: params.endDate,
      });
      bookingId = booking._id;
      expiresAt = booking.expiresAt;
    }
    const payment = await recordPayment(
      {
        bookingId,
        cardNumber: rawCardNumber,
        cardHolder: params.cardHolder,
        expiryMonth: params.expiryMonth,
        expiryYear: params.expiryYear,
        cvv: params.cvv,
      }
    );
    revalidateBookingPaths();
    if (payment.status === "failed") return { success: false, error: "Payment was declined. Retry this booking or cancel it from My Bookings.", bookingId, expiresAt };

    return { success: true, data: { bookingId } };
  } catch (error) {
    revalidateBookingPaths();
    return { success: false, error: error instanceof Error ? error.message : "Unable to complete payment. Check My Bookings before trying again.", bookingId, expiresAt };
  }
}

export async function cancelBookingAction(bookingId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Please log in." };

  const booking = await getBookingById(bookingId);
  if (!booking) return { success: false, error: "Booking not found." };
  if (booking.userId !== user._id && !user.isAdmin) return { success: false, error: "Not authorized." };
  if (booking.status === "completed" || booking.status === "cancelled") {
    return { success: false, error: "This booking can no longer be cancelled." };
  }

  try {
    await deleteBooking(bookingId);
    revalidateBookingPaths();
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unable to cancel booking." };
  }
}

export async function updateBookingStatusAction(bookingId: string, status: BookingStatus): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user?.isAdmin) return { success: false, error: "Not authorized." };

  try {
    await updateBookingStatus(bookingId, status);
    revalidateBookingPaths();
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unable to update booking." };
  }
}

export async function deleteBookingAction(bookingId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user?.isAdmin) return { success: false, error: "Not authorized." };

  try {
    await deleteBooking(bookingId);
    revalidateBookingPaths();
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Unable to cancel booking." };
  }
}
