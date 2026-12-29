import React, { type FormEvent } from 'react';
import {
  CHECK_IN_WINDOWS,
  PAYMENT_METHODS,
  type BookingPlanKey,
  type MembershipPlan,
} from '../data/mockData';
import { PlanSelectionCard } from './PlanSelectionCard';
import { MaterialIcon } from './MaterialIcon';

export interface BookingPanelContentProps {
  readonly plans: readonly MembershipPlan[];
  readonly selectedPlanKey: BookingPlanKey;
  readonly selectedPlan: MembershipPlan;
  readonly onSelectPlan: (key: BookingPlanKey) => void;
  readonly memberName: string;
  readonly onMemberNameChange: (value: string) => void;
  readonly contact: string;
  readonly onContactChange: (value: string) => void;
  readonly startDate: string;
  readonly onStartDateChange: (value: string) => void;
  readonly checkInWindow: string;
  readonly onCheckInWindowChange: (value: string) => void;
  readonly paymentMethod: string;
  readonly onPaymentMethodChange: (value: string) => void;
  readonly formattedTotalDue: string;
  readonly feedbackMessage: string | null;
  readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export const BookingPanelContent: React.FC<BookingPanelContentProps> = ({
  plans,
  selectedPlanKey,
  selectedPlan,
  onSelectPlan,
  memberName,
  onMemberNameChange,
  contact,
  onContactChange,
  startDate,
  onStartDateChange,
  checkInWindow,
  onCheckInWindowChange,
  paymentMethod,
  onPaymentMethodChange,
  formattedTotalDue,
  feedbackMessage,
  onSubmit,
}) => {
  return (
    <>
      <section
        aria-label="Select membership duration"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md"
      >
        {plans.map((plan) => (
          <PlanSelectionCard
            key={plan.key}
            plan={plan}
            isSelected={selectedPlanKey === plan.key}
            onSelect={onSelectPlan}
          />
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <form
          onSubmit={onSubmit}
          className="xl:col-span-8 bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between border-b border-outline-variant dark:border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
              Member Booking Details
            </h2>
            <span className="font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant">
              Pending Gym Activation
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
                onChange={(event) => onMemberNameChange(event.target.value)}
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
                onChange={(event) => onContactChange(event.target.value)}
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
                onChange={(event) => onSelectPlan(event.target.value as BookingPlanKey)}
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
                Preferred Visit Date
              </label>
              <input
                id="booking-date"
                type="date"
                required
                value={startDate}
                onChange={(event) => onStartDateChange(event.target.value)}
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
                onChange={(event) => onCheckInWindowChange(event.target.value)}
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
                onChange={(event) => onPaymentMethodChange(event.target.value)}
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
                Preferred Visit
              </span>
              <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
                {startDate}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                Activation Policy
              </span>
              <span className="font-body text-body-sm text-primary dark:text-primary text-right">
                Starts on admin activation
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
    </>
  );
};

export default BookingPanelContent;
