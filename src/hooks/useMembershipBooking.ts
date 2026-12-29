import { useState, useMemo, useCallback, useEffect, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MEMBERSHIP_PLANS,
  TRAINER_PACKAGES,
  CHECK_IN_WINDOWS,
  PAYMENT_METHODS,
  type RateCategory,
  type BookingPlanKey,
  type TrainerPackageKey,
  type MembershipPlan,
  type TrainerPackageOption,
  type PersonalTrainer,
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
  readonly rateCategory: RateCategory;
  readonly setRateCategory: (category: RateCategory) => void;
  readonly selectedPlanKey: BookingPlanKey;
  readonly selectedPlan: MembershipPlan;
  readonly selectedPlanDisplayLabel: string;
  readonly selectPlan: (key: BookingPlanKey) => void;
  readonly trainerPackages: readonly TrainerPackageOption[];
  readonly trainerPackageKey: TrainerPackageKey;
  readonly selectedTrainerPackage: TrainerPackageOption;
  readonly selectTrainerPackage: (key: TrainerPackageKey) => void;
  readonly trainers: readonly PersonalTrainer[];
  readonly selectedTrainerId: string | null;
  readonly selectedTrainer: PersonalTrainer | null;
  readonly selectTrainer: (trainerId: string | null) => void;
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
  readonly passSubtotalFormatted: string;
  readonly trainerFeeFormatted: string;
  readonly formattedTotalDue: string;
  readonly feedbackMessage: string | null;
  readonly latestReceipt: ConfirmedPassReceipt | null;
  readonly bookings: readonly MembershipBookingRecord[];
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function formatPeso(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}

export function getPlanPrice(plan: MembershipPlan, rateCategory: RateCategory): number {
  if (!plan.hasStudentDiscount) {
    return plan.regularPrice;
  }
  return rateCategory === 'student' ? plan.studentPrice : plan.regularPrice;
}

export function useMembershipBooking(): UseMembershipBookingResult {
  const { bookings, trainers, addBooking } = useBookingsContext();
  const [searchParams] = useSearchParams();

  const [rateCategory, setRateCategory] = useState<RateCategory>('regular');
  const [selectedPlanKey, setSelectedPlanKey] = useState<BookingPlanKey>('monthly');
  const [trainerPackageKey, setTrainerPackageKey] = useState<TrainerPackageKey>('none');
  const [selectedTrainerId, setSelectedTrainerId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(getTodayIsoDate);
  const [checkInWindow, setCheckInWindow] = useState<string>(CHECK_IN_WINDOWS[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [latestReceipt, setLatestReceipt] = useState<ConfirmedPassReceipt | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const availableTrainers = useMemo(
    () => trainers.filter((trainer) => trainer.available),
    [trainers]
  );

  // Sync URL pre-selection (?trainer=<id>&pt=<single|promo12>)
  useEffect(() => {
    const requestedTrainerId = searchParams.get('trainer');
    const requestedPt = searchParams.get('pt');

    if (requestedPt === 'single' || requestedPt === 'promo12') {
      setTrainerPackageKey(requestedPt);
    }

    if (requestedTrainerId) {
      const match = trainers.find((t) => t.id === requestedTrainerId && t.available);
      if (match) {
        setSelectedTrainerId(match.id);
        if (requestedPt !== 'single' && requestedPt !== 'promo12') {
          setTrainerPackageKey((prev) => (prev === 'none' ? 'single' : prev));
        }
      }
    }
  }, [searchParams, trainers]);

  // If the currently selected trainer is toggled unavailable by admin, reset selection safely
  useEffect(() => {
    if (!selectedTrainerId) {
      return;
    }
    const stillAvailable = trainers.some(
      (trainer) => trainer.id === selectedTrainerId && trainer.available
    );
    if (!stillAvailable) {
      setSelectedTrainerId(availableTrainers[0]?.id ?? null);
    }
  }, [selectedTrainerId, trainers, availableTrainers]);

  const selectedPlan = useMemo(() => {
    return MEMBERSHIP_PLANS.find((plan) => plan.key === selectedPlanKey) ?? MEMBERSHIP_PLANS[1];
  }, [selectedPlanKey]);

  const selectedTrainerPackage = useMemo(() => {
    return (
      TRAINER_PACKAGES.find((pkg) => pkg.key === trainerPackageKey) ?? TRAINER_PACKAGES[0]
    );
  }, [trainerPackageKey]);

  const selectedTrainer = useMemo(() => {
    if (trainerPackageKey === 'none' || !selectedTrainerId) {
      return null;
    }
    return trainers.find((t) => t.id === selectedTrainerId && t.available) ?? null;
  }, [trainerPackageKey, selectedTrainerId, trainers]);

  const selectPlan = useCallback((key: BookingPlanKey) => {
    setSelectedPlanKey(key);
  }, []);

  const selectTrainerPackage = useCallback(
    (key: TrainerPackageKey) => {
      setTrainerPackageKey(key);
      if (key === 'none') {
        setSelectedTrainerId(null);
      } else if (!selectedTrainerId && availableTrainers.length > 0) {
        setSelectedTrainerId(availableTrainers[0].id);
      }
    },
    [selectedTrainerId, availableTrainers]
  );

  const selectTrainer = useCallback(
    (trainerId: string | null) => {
      if (!trainerId) {
        setSelectedTrainerId(null);
        setTrainerPackageKey('none');
        return;
      }
      const target = trainers.find((t) => t.id === trainerId && t.available);
      if (!target) {
        return;
      }
      setSelectedTrainerId(target.id);
      setTrainerPackageKey((prev) => (prev === 'none' ? 'single' : prev));
    },
    [trainers]
  );

  const passPrice = getPlanPrice(selectedPlan, rateCategory);
  const trainerFee = trainerPackageKey === 'none' ? 0 : selectedTrainerPackage.price;
  const totalAmount = passPrice + trainerFee;

  const selectedPlanDisplayLabel = selectedPlan.hasStudentDiscount
    ? `${selectedPlan.label} (${rateCategory === 'student' ? 'Student' : 'Regular'})`
    : selectedPlan.label;

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedName = memberName.trim() || 'New Member';
      const totalFormatted = formatPeso(totalAmount);

      const resolvedTrainer =
        trainerPackageKey !== 'none' ? selectedTrainer ?? availableTrainers[0] ?? null : null;
      const trainerPackageLabel =
        trainerPackageKey !== 'none'
          ? `${selectedTrainerPackage.label} (${selectedTrainerPackage.priceFormatted})`
          : undefined;

      const created = addBooking({
        memberName: trimmedName,
        passType: selectedPlanDisplayLabel,
        durationDays: selectedPlan.durationDays,
        amountFormatted: totalFormatted,
        trainerId: resolvedTrainer?.id,
        trainerName: resolvedTrainer?.name,
        trainerPackageLabel,
      });

      setLatestReceipt({
        record: created,
        checkInWindow,
        paymentMethod,
      });
      setFeedbackMessage(
        resolvedTrainer
          ? `Booking ${created.id} submitted as Pending for ${trimmedName} (${selectedPlanDisplayLabel} + ${resolvedTrainer.name}). Activates once the gym owner approves it.`
          : `Booking ${created.id} submitted as Pending for ${trimmedName} (${selectedPlanDisplayLabel}). Membership activates once the gym owner activates it.`
      );
      setMemberName('');
      setContact('');
    },
    [
      memberName,
      totalAmount,
      trainerPackageKey,
      selectedTrainer,
      availableTrainers,
      selectedTrainerPackage,
      selectedPlanDisplayLabel,
      selectedPlan,
      checkInWindow,
      paymentMethod,
      addBooking,
    ]
  );

  const filteredBookings = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) {
      return bookings;
    }
    return bookings.filter((booking) =>
      `${booking.id} ${booking.memberName} ${booking.passType} ${booking.trainerName ?? ''} ${booking.startDate} ${booking.status}`
        .toLowerCase()
        .includes(normalized)
    );
  }, [bookings, searchQuery]);

  return {
    plans: MEMBERSHIP_PLANS,
    rateCategory,
    setRateCategory,
    selectedPlanKey,
    selectedPlan,
    selectedPlanDisplayLabel,
    selectPlan,
    trainerPackages: TRAINER_PACKAGES,
    trainerPackageKey,
    selectedTrainerPackage,
    selectTrainerPackage,
    trainers,
    selectedTrainerId,
    selectedTrainer,
    selectTrainer,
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
    passSubtotalFormatted: formatPeso(passPrice),
    trainerFeeFormatted: formatPeso(trainerFee),
    formattedTotalDue: `${formatPeso(totalAmount)}.00`,
    feedbackMessage,
    latestReceipt,
    bookings: filteredBookings,
    searchQuery,
    setSearchQuery,
    handleSubmit,
  };
}
