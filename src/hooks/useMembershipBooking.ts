import { useState, useMemo, useCallback, type FormEvent } from 'react';
import {
  MEMBERSHIP_PLANS,
  CHECK_IN_WINDOWS,
  PAYMENT_METHODS,
  type BookingPlanKey,
  type MembershipPlan,
  type MembershipBookingRecord,
} from '../data/mockData';
import { useBookingsContext, getTodayIsoDate } from '../context/BookingsContext';

export interface ConfirmedPassReceipt {
  readonly record: MembershipBookingRecord;
  readonly checkInWindow: string;
  readonly paymentMethod: string;
}

export interface UseMembershipBookingResult {
  readonly plans: readonly MembershipPlan[];
  readonly selectedPlanKey: BookingPlanKey;
  readonly selectedPlan: MembershipPlan;
  readonly selectPlan: (key: BookingPlanKey) => void;
  readonly memberName: string;
  readonly setMemberName: (value: string) => void;
  readonly contact: string;
  readonly setContact: (value: string) => void;
  readonly startDate: string;
  readonly setStartDate: (value: string) => void;
  readonly checkInWindow: string;
  readonly setCheckInWindow: (value: string) => void;
  readonly paymentMethod: string;
  readonly setPaymentMethod: (value: string) => void;
  readonly formattedTotalDue: string;
  readonly feedbackMessage: string | null;
  readonly latestReceipt: ConfirmedPassReceipt | null;
  readonly bookings: readonly MembershipBookingRecord[];
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const PLAN_DURATION_DAYS: Record<BookingPlanKey, number> = {
  daily: 1,
  weekly: 7,
  monthly: 30,
};

function formatPeso(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}

export function useMembershipBooking(): UseMembershipBookingResult {
  const { bookings, addBooking } = useBookingsContext();
  const [selectedPlanKey, setSelectedPlanKey] = useState<BookingPlanKey>('monthly');
  const [memberName, setMemberName] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(getTodayIsoDate);
  const [checkInWindow, setCheckInWindow] = useState<string>(CHECK_IN_WINDOWS[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [latestReceipt, setLatestReceipt] = useState<ConfirmedPassReceipt | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedPlan = useMemo(() => {
    return MEMBERSHIP_PLANS.find((plan) => plan.key === selectedPlanKey) ?? MEMBERSHIP_PLANS[2];
  }, [selectedPlanKey]);

  const selectPlan = useCallback((key: BookingPlanKey) => {
    setSelectedPlanKey(key);
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedName = memberName.trim() || 'New Member';
      const amountFormatted = formatPeso(selectedPlan.price);
      const durationDays = PLAN_DURATION_DAYS[selectedPlan.key] ?? 30;

      const created = addBooking({
        memberName: trimmedName,
        passType: selectedPlan.label,
        durationDays,
        amountFormatted,
      });

      setLatestReceipt({
        record: created,
        checkInWindow,
        paymentMethod,
      });
      setFeedbackMessage(
        `Booking ${created.id} submitted as Pending for ${trimmedName} (${selectedPlan.label}). Membership activates once the gym owner activates it.`
      );
      setMemberName('');
      setContact('');
    },
    [memberName, selectedPlan, checkInWindow, paymentMethod, addBooking]
  );

  const filteredBookings = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) {
      return bookings;
    }
    return bookings.filter((booking) =>
      `${booking.id} ${booking.memberName} ${booking.passType} ${booking.startDate} ${booking.status}`
        .toLowerCase()
        .includes(normalized)
    );
  }, [bookings, searchQuery]);

  return {
    plans: MEMBERSHIP_PLANS,
    selectedPlanKey,
    selectedPlan,
    selectPlan,
    memberName,
    setMemberName,
    contact,
    setContact,
    startDate,
    setStartDate,
    checkInWindow,
    setCheckInWindow,
    paymentMethod,
    setPaymentMethod,
    formattedTotalDue: `${formatPeso(selectedPlan.price)}.00`,
    feedbackMessage,
    latestReceipt,
    bookings: filteredBookings,
    searchQuery,
    setSearchQuery,
    handleSubmit,
  };
}
