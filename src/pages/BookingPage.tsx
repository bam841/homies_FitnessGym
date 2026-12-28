import React from 'react';
import {
  CHECK_IN_WINDOWS,
  PAYMENT_METHODS,
  type BookingPlanKey,
} from '../data/mockData';
import { useMembershipBooking } from '../hooks/useMembershipBooking';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { PlanSelectionCard } from '../components/PlanSelectionCard';
import { MaterialIcon } from '../components/MaterialIcon';
import { StatusPill } from '../components/StatusPill';

export interface BookingPageProps {
  readonly className?: string;
}

export const BookingPage: React.FC<BookingPageProps> = ({ className = '' }) => {
  const {
    plans,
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
    formattedTotalDue,
    feedbackMessage,
    bookings,
    searchQuery,
    setSearchQuery,
    handleSubmit,
  } = useMembershipBooking();

  return (
    <DashboardLayout
      searchPlaceholder="Search member bookings, passes, or dates..."
      searchAriaLabel="Search bookings"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className={`flex flex-col gap-gutter-lg ${className}`.trim()}>
        <PanelHeader
          title="Membership Booking"
          subtitle="Book a Daily, Weekly, or Monthly gymnasium pass with instant floor check-in."
        />

        <section
          aria-label="Select membership duration"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md"
        >
          {plans.map((plan) => (
            <PlanSelectionCard
              key={plan.key}
              plan={plan}
              isSelected={selectedPlanKey === plan.key}
              onSelect={selectPlan}
            />
          ))}
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
          <form
            onSubmit={handleSubmit}
            className="xl:col-span-8 bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between border-b border-outline-variant dark:border-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                Member Booking Details
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant">
                Instant QR Pass
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="booking-name"
                  className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
                >
                  Member Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  value={memberName}
                  onChange={(event) => setMemberName(event.target.value)}
                  placeholder="e.g. Marco Santos"
                  className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface placeholder:text-on-surface-variant dark:placeholder:text-on-surface-variant focus:border-primary dark:focus:border-primary focus:ring-0"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="booking-contact"
                  className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
                >
                  Mobile Number or Email
                </label>
                <input
                  id="booking-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  placeholder="e.g. +63 917 555 0142"
                  className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface placeholder:text-on-surface-variant dark:placeholder:text-on-surface-variant focus:border-primary dark:focus:border-primary focus:ring-0"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="booking-tier"
                  className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
                >
                  Membership Duration
                </label>
                <select
                  id="booking-tier"
                  value={selectedPlanKey}
                  onChange={(event) => selectPlan(event.target.value as BookingPlanKey)}
                  className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface focus:border-primary dark:focus:border-primary focus:ring-0"
                >
                  {plans.map((plan) => (
                    <option key={plan.key} value={plan.key}>
                      {plan.label} — {plan.priceFormatted} ({plan.duration})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="booking-date"
                  className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
                >
                  Start Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  required
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-mono text-mono-md text-on-surface dark:text-on-surface focus:border-primary dark:focus:border-primary focus:ring-0"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="booking-slot"
                  className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
                >
                  Preferred Check-in Window
                </label>
                <select
                  id="booking-slot"
                  value={checkInWindow}
                  onChange={(event) => setCheckInWindow(event.target.value)}
                  className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface focus:border-primary dark:focus:border-primary focus:ring-0"
                >
                  {CHECK_IN_WINDOWS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="booking-payment"
                  className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant"
                >
                  Payment Method
                </label>
                <select
                  id="booking-payment"
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface focus:border-primary dark:focus:border-primary focus:ring-0"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant dark:border-outline-variant">
              {feedbackMessage ? (
                <p className="font-body text-body-sm text-primary dark:text-primary">
                  {feedbackMessage}
                </p>
              ) : null}
              <button
                type="submit"
                className="ml-auto inline-flex items-center gap-gutter-xs bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md px-gutter-lg py-gutter-sm rounded hover:bg-on-primary-container dark:hover:bg-on-primary-container transition-colors duration-state-change"
              >
                <MaterialIcon name="check_circle" className="text-body-md" />
                <span>Confirm Membership Booking</span>
              </button>
            </div>
          </form>

          <aside className="xl:col-span-4 bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
              Booking Summary
            </h2>
            <div className="flex flex-col gap-gutter-sm border-y border-outline-variant dark:border-outline-variant py-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                  Selected Plan
                </span>
                <span className="font-label text-label-md text-on-surface dark:text-on-surface">
                  {selectedPlan.label}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                  Access Duration
                </span>
                <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
                  {selectedPlan.duration}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                  Start Date
                </span>
                <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
                  {startDate}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                  Facility Access
                </span>
                <span className="font-body text-body-sm text-primary dark:text-primary">
                  All Zones Included
                </span>
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
                Total Due
              </span>
              <span className="font-display text-headline-md text-primary dark:text-primary tabular-nums">
                {formattedTotalDue}
              </span>
            </div>
          </aside>
        </section>

        <section className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
              Recent Membership Bookings
            </h2>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Daily, Weekly &amp; Monthly passes
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant dark:border-outline-variant">
                  <th className="py-gutter-sm pr-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Booking ID
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Member
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Pass Type
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Start Date
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Amount
                  </th>
                  <th className="py-gutter-sm pl-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant text-right">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant dark:divide-outline-variant">
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="py-gutter-md pr-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                      {booking.id}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface dark:text-on-surface">
                      {booking.memberName}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                      {booking.passType}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                      {booking.startDate}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
                      {booking.amountFormatted}
                    </td>
                    <td className="py-gutter-md pl-gutter-md text-right">
                      <StatusPill label={booking.status} tone="primary" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {bookings.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant py-gutter-lg text-center">
              No bookings match your search query.
            </p>
          ) : null}
        </section>
      </div>
    </DashboardLayout>
  );
};

export default BookingPage;
