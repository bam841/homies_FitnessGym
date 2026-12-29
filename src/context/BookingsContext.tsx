import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_BOOKINGS,
  CLUB_MEMBERS,
  PERSONAL_TRAINERS,
  type MembershipBookingRecord,
  type ClubMember,
  type MemberStatus,
  type SubscriptionOption,
  type PersonalTrainer,
} from '../data/mockData';

export interface NewBookingInput {
  readonly memberName: string;
  readonly passType: string;
  readonly durationDays: number;
  readonly amountFormatted: string;
  readonly trainerId?: string;
  readonly trainerName?: string;
  readonly trainerPackageLabel?: string;
}

export interface ActivationResult {
  readonly member: ClubMember;
  readonly activatedOn: string;
  readonly sessionEnds: string;
}

export interface BookingsContextValue {
  readonly bookings: readonly MembershipBookingRecord[];
  readonly members: readonly ClubMember[];
  readonly trainers: readonly PersonalTrainer[];
  readonly addBooking: (input: NewBookingInput) => MembershipBookingRecord;
  readonly activateMember: (memberId: string) => ActivationResult | null;
  readonly renewMemberWithPlan: (
    memberId: string,
    plan: SubscriptionOption
  ) => ActivationResult | null;
  readonly expireMember: (memberId: string) => ClubMember | null;
  readonly setMemberPendingOrExpiring: (
    memberId: string,
    status: Extract<MemberStatus, 'pending' | 'expiring'>
  ) => ClubMember | null;
  readonly toggleTrainerAvailability: (trainerId: string) => PersonalTrainer | null;
}

const BOOKINGS_STORAGE_KEY = 'homies_fitness_bookings_v3';
const MEMBERS_STORAGE_KEY = 'homies_fitness_members_v3';
const TRAINERS_STORAGE_KEY = 'homies_fitness_trainers_v2';

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(baseIsoDate: string, durationDays: number): string {
  const [yearStr, monthStr, dayStr] = baseIsoDate.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const date =
    Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day)
      ? new Date(Date.UTC(year, month - 1, day))
      : new Date();
  date.setUTCDate(date.getUTCDate() + durationDays);
  return date.toISOString().slice(0, 10);
}

function loadFromStorage<T>(key: string, fallback: readonly T[]): readonly T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as T[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return fallback;
}

function saveToStorage<T>(key: string, data: readonly T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function computeNextSequence(
  ids: readonly string[],
  prefix: string,
  defaultStart: number
): number {
  let maxNum = defaultStart - 1;
  for (const id of ids) {
    if (id.startsWith(prefix)) {
      const parsed = Number(id.slice(prefix.length));
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return maxNum + 1;
}

const BookingsContext = createContext<BookingsContextValue | null>(null);

export interface BookingsProviderProps {
  readonly children: React.ReactNode;
}

export const BookingsProvider: React.FC<BookingsProviderProps> = ({ children }) => {
  const [bookings, setBookings] = useState<readonly MembershipBookingRecord[]>(() =>
    loadFromStorage(BOOKINGS_STORAGE_KEY, INITIAL_BOOKINGS)
  );
  const [members, setMembers] = useState<readonly ClubMember[]>(() =>
    loadFromStorage(MEMBERS_STORAGE_KEY, CLUB_MEMBERS)
  );
  const [trainers, setTrainers] = useState<readonly PersonalTrainer[]>(() =>
    loadFromStorage(TRAINERS_STORAGE_KEY, PERSONAL_TRAINERS)
  );

  const persistBookings = useCallback(
    (updater: (prev: readonly MembershipBookingRecord[]) => readonly MembershipBookingRecord[]) => {
      setBookings((prev) => {
        const next = updater(prev);
        saveToStorage(BOOKINGS_STORAGE_KEY, next);
        return next;
      });
    },
    []
  );

  const persistMembers = useCallback(
    (updater: (prev: readonly ClubMember[]) => readonly ClubMember[]) => {
      setMembers((prev) => {
        const next = updater(prev);
        saveToStorage(MEMBERS_STORAGE_KEY, next);
        return next;
      });
    },
    []
  );

  const persistTrainers = useCallback(
    (updater: (prev: readonly PersonalTrainer[]) => readonly PersonalTrainer[]) => {
      setTrainers((prev) => {
        const next = updater(prev);
        saveToStorage(TRAINERS_STORAGE_KEY, next);
        return next;
      });
    },
    []
  );

  const addBooking = useCallback(
    (input: NewBookingInput): MembershipBookingRecord => {
      const nextBookingNumber = computeNextSequence(
        bookings.map((b) => b.id),
        'BK-',
        2092
      );
      const nextMemberNumber = computeNextSequence(
        members.map((m) => m.id),
        'MF-',
        1100
      );

      const bookingId = `BK-${nextBookingNumber}`;
      const memberId = `MF-${nextMemberNumber}`;

      const bookingRecord: MembershipBookingRecord = {
        id: bookingId,
        memberName: input.memberName,
        passType: input.passType,
        durationDays: input.durationDays,
        startDate: 'Pending activation',
        amountFormatted: input.amountFormatted,
        status: 'Pending',
        trainerId: input.trainerId,
        trainerName: input.trainerName,
        trainerPackageLabel: input.trainerPackageLabel,
      };

      const pendingMember: ClubMember = {
        id: memberId,
        name: input.memberName,
        plan: input.passType,
        durationDays: input.durationDays,
        monthlyFeeFormatted: input.amountFormatted,
        lastCheckIn: 'Awaiting activation',
        activatedOn: null,
        sessionEnds: 'Pending activation',
        status: 'pending',
        bookingId,
        trainerId: input.trainerId,
        trainerName: input.trainerName,
        trainerPackageLabel: input.trainerPackageLabel,
      };

      persistBookings((prev) => [bookingRecord, ...prev]);
      persistMembers((prev) => [pendingMember, ...prev]);
      return bookingRecord;
    },
    [bookings, members, persistBookings, persistMembers]
  );

  const activateMember = useCallback(
    (memberId: string): ActivationResult | null => {
      const target = members.find((member) => member.id === memberId);
      if (!target) {
        return null;
      }

      const todayIso = getTodayIsoDate();
      const duration = target.durationDays > 0 ? target.durationDays : 30;
      const sessionEnds = addDaysToIsoDate(todayIso, duration);

      const updatedMember: ClubMember = {
        ...target,
        status: 'active',
        activatedOn: todayIso,
        sessionEnds,
        lastCheckIn: `Activated ${todayIso}`,
      };

      persistMembers((prev) =>
        prev.map((member) => (member.id === memberId ? updatedMember : member))
      );

      if (target.bookingId) {
        const linkedBookingId = target.bookingId;
        persistBookings((prev) =>
          prev.map((booking) =>
            booking.id === linkedBookingId
              ? { ...booking, status: 'Active', startDate: todayIso }
              : booking
          )
        );
      }

      return {
        member: updatedMember,
        activatedOn: todayIso,
        sessionEnds,
      };
    },
    [members, persistMembers, persistBookings]
  );

  const renewMemberWithPlan = useCallback(
    (memberId: string, plan: SubscriptionOption): ActivationResult | null => {
      const target = members.find((member) => member.id === memberId);
      if (!target) {
        return null;
      }

      const todayIso = getTodayIsoDate();
      const baseDate =
        target.status === 'active' &&
        target.sessionEnds > todayIso &&
        /^\d{4}-\d{2}-\d{2}$/.test(target.sessionEnds)
          ? target.sessionEnds
          : todayIso;
      const sessionEnds = addDaysToIsoDate(baseDate, plan.durationDays);

      const updatedMember: ClubMember = {
        ...target,
        plan: plan.name,
        durationDays: plan.durationDays,
        monthlyFeeFormatted: plan.feeFormatted,
        status: 'active',
        activatedOn: todayIso,
        sessionEnds,
      };

      persistMembers((prev) =>
        prev.map((member) => (member.id === memberId ? updatedMember : member))
      );

      if (target.bookingId) {
        const linkedBookingId = target.bookingId;
        persistBookings((prev) =>
          prev.map((booking) =>
            booking.id === linkedBookingId
              ? {
                  ...booking,
                  passType: plan.name,
                  durationDays: plan.durationDays,
                  amountFormatted: plan.feeFormatted,
                  startDate: todayIso,
                  status: 'Active',
                }
              : booking
          )
        );
      }

      return {
        member: updatedMember,
        activatedOn: todayIso,
        sessionEnds,
      };
    },
    [members, persistMembers, persistBookings]
  );

  const expireMember = useCallback(
    (memberId: string): ClubMember | null => {
      const target = members.find((member) => member.id === memberId);
      if (!target) {
        return null;
      }

      const updatedMember: ClubMember = {
        ...target,
        status: 'expired',
        sessionEnds: 'Expired',
      };

      persistMembers((prev) =>
        prev.map((member) => (member.id === memberId ? updatedMember : member))
      );

      return updatedMember;
    },
    [members, persistMembers]
  );

  const setMemberPendingOrExpiring = useCallback(
    (
      memberId: string,
      status: Extract<MemberStatus, 'pending' | 'expiring'>
    ): ClubMember | null => {
      const target = members.find((member) => member.id === memberId);
      if (!target) {
        return null;
      }

      const todayIso = getTodayIsoDate();
      const updatedMember: ClubMember =
        status === 'pending'
          ? {
              ...target,
              status: 'pending',
              activatedOn: null,
              sessionEnds: 'Pending activation',
            }
          : {
              ...target,
              status: 'expiring',
              sessionEnds: addDaysToIsoDate(todayIso, 2),
            };

      persistMembers((prev) =>
        prev.map((member) => (member.id === memberId ? updatedMember : member))
      );

      if (status === 'pending' && target.bookingId) {
        const linkedBookingId = target.bookingId;
        persistBookings((prev) =>
          prev.map((booking) =>
            booking.id === linkedBookingId
              ? { ...booking, status: 'Pending', startDate: 'Pending activation' }
              : booking
          )
        );
      }

      return updatedMember;
    },
    [members, persistMembers, persistBookings]
  );

  const toggleTrainerAvailability = useCallback(
    (trainerId: string): PersonalTrainer | null => {
      const target = trainers.find((trainer) => trainer.id === trainerId);
      if (!target) {
        return null;
      }
      const nextAvailable = !target.available;
      const updatedTrainer: PersonalTrainer = {
        ...target,
        available: nextAvailable,
        availabilityNote: nextAvailable
          ? 'Available for 1-on-1 & PT Promo bookings'
          : 'Fully booked — temporarily unavailable',
      };
      persistTrainers((prev) =>
        prev.map((trainer) => (trainer.id === trainerId ? updatedTrainer : trainer))
      );
      return updatedTrainer;
    },
    [trainers, persistTrainers]
  );

  return (
    <BookingsContext.Provider
      value={{
        bookings,
        members,
        trainers,
        addBooking,
        activateMember,
        renewMemberWithPlan,
        expireMember,
        setMemberPendingOrExpiring,
        toggleTrainerAvailability,
      }}
    >
      {children}
    </BookingsContext.Provider>
  );
};

export function useBookingsContext(): BookingsContextValue {
  const ctx = useContext(BookingsContext);
  if (!ctx) {
    throw new Error('useBookingsContext must be used inside BookingsProvider');
  }
  return ctx;
}
