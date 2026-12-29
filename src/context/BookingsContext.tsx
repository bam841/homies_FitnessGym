import React, { createContext, useContext, useState, useCallback } from 'react';
import { INITIAL_BOOKINGS, type MembershipBookingRecord } from '../data/mockData';

export interface NewBookingInput {
  readonly memberName: string;
  readonly passType: string;
  readonly startDate: string;
  readonly amountFormatted: string;
}

export interface BookingsContextValue {
  readonly bookings: readonly MembershipBookingRecord[];
  readonly addBooking: (input: NewBookingInput) => MembershipBookingRecord;
}

const BookingsContext = createContext<BookingsContextValue | null>(null);

export interface BookingsProviderProps {
  readonly children: React.ReactNode;
}

export const BookingsProvider: React.FC<BookingsProviderProps> = ({ children }) => {
  const [bookings, setBookings] = useState<readonly MembershipBookingRecord[]>(INITIAL_BOOKINGS);
  const [nextBookingNum, setNextBookingNum] = useState<number>(2092);

  const addBooking = useCallback(
    (input: NewBookingInput): MembershipBookingRecord => {
      const record: MembershipBookingRecord = {
        id: `BK-${nextBookingNum}`,
        memberName: input.memberName,
        passType: input.passType,
        startDate: input.startDate,
        amountFormatted: input.amountFormatted,
        status: 'Confirmed',
      };
      setBookings((prev) => [record, ...prev]);
      setNextBookingNum((prev) => prev + 1);
      return record;
    },
    [nextBookingNum]
  );

  return (
    <BookingsContext.Provider value={{ bookings, addBooking }}>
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
