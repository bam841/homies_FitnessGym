import { useState, useMemo, useCallback, type FormEvent } from 'react';
import {
  MEMBERSHIP_PLANS,
  CHECK_IN_WINDOWS,
  PAYMENT_METHODS,
  INITIAL_BOOKINGS,
  type BookingPlanKey,
  type MembershipPlan,
  type MembershipBookingRecord,
} from '../data/mockData';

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
  readonly bookings: readonly MembershipBookingRecord[];
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function formatPeso(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}

export function useMembershipBooking(): UseMembershipBookingResult {
  const [selectedPlanKey, setSelectedPlanKey] = useState<BookingPlanKey>('monthly');
  const [memberName, setMemberName] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('2026-12-28');
  const [checkInWindow, setCheckInWindow] = useState<string>(CHECK_IN_WINDOWS[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [bookings, setBookings] = useState<readonly MembershipBookingRecord[]>(INITIAL_BOOKINGS);
  const [nextBookingNum, setNextBookingNum] = useState<number>(2092);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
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
      const resolvedDate = startDate || '2026-12-28';
      const amountFormatted = formatPeso(selectedPlan.price);

      const newRecord: MembershipBookingRecord = {
        id: `BK-${nextBookingNum}`,
        memberName: trimmedName,
        passType: selectedPlan.label,
        startDate: resolvedDate,
        amountFormatted,
        status: 'Confirmed',
      };

      setBookings((prev) => [newRecord, ...prev]);
      setNextBookingNum((prev) => prev + 1);
      setFeedbackMessage(
        `Booked ${selectedPlan.label} for ${trimmedName} (${amountFormatted}).`
      );
      setMemberName('');
      setContact('');
    },
    [memberName, startDate, selectedPlan, nextBookingNum]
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
    bookings: filteredBookings,
    searchQuery,
    setSearchQuery,
    handleSubmit,
  };
}
