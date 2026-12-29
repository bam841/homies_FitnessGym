import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../data/mockData';
import { useMembershipBooking } from '../hooks/useMembershipBooking';
import { BookingPanelContent } from '../components/BookingPanelContent';
import { MaterialIcon } from '../components/MaterialIcon';
import { StatusPill } from '../components/StatusPill';

export interface PublicBookingPageProps {
  readonly className?: string;
}

export const PublicBookingPage: React.FC<PublicBookingPageProps> = ({ className = '' }) => {
  const {
    plans,
    rateCategory,
    setRateCategory,
    selectedPlanKey,
    selectedPlan,
    selectedPlanDisplayLabel,
    selectPlan,
    trainerPackages,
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
    passSubtotalFormatted,
    trainerFeeFormatted,
    formattedTotalDue,
    feedbackMessage,
    latestReceipt,
    handleSubmit,
  } = useMembershipBooking();

  return (
    <div
      className={`min-h-screen flex flex-col bg-surface dark:bg-surface text-on-surface dark:text-on-surface ${className}`.trim()}
    >
      <header className="border-b border-outline-variant dark:border-outline-variant bg-surface dark:bg-surface">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <Link to="/" className="inline-flex items-center gap-gutter-sm">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border-4 border-primary dark:border-primary"
              aria-hidden="true"
            />
            <span className="font-display text-headline-sm italic tracking-tight text-primary dark:text-primary uppercase">
              {BRAND.name}
            </span>
          </Link>

          <div className="flex items-center gap-gutter-sm">
            <Link
              to="/#trainers"
              className="hidden sm:inline-flex items-center gap-gutter-xs text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary font-label text-label-md px-gutter-md py-gutter-sm transition-colors duration-state-change"
            >
              Meet Trainers
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-gutter-xs bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant text-on-surface dark:text-on-surface hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary font-label text-label-md px-gutter-md py-gutter-sm rounded transition-colors duration-state-change"
            >
              <MaterialIcon name="arrow_back" className="text-body-md" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="inline-flex items-center gap-gutter-xs text-primary dark:text-primary">
            <MaterialIcon name="diamond" filled className="text-body-sm" />
            <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
              Homies Gym Rate · Open Daily 6AM – 10PM
            </span>
          </div>
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-on-surface">
            Book Your Gym Pass &amp; Trainer
          </h1>
          <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant max-w-2xl">
            Choose Student or Regular Daily/Monthly passes (or our 1 Year Membership taking effect in 2027), optionally add an available personal trainer, and submit. All bookings start as Pending and activate on the day the gym owner approves your session.
          </p>
        </div>

        <BookingPanelContent
          plans={plans}
          rateCategory={rateCategory}
          onRateCategoryChange={setRateCategory}
          selectedPlanKey={selectedPlanKey}
          selectedPlan={selectedPlan}
          selectedPlanDisplayLabel={selectedPlanDisplayLabel}
          onSelectPlan={selectPlan}
          trainerPackages={trainerPackages}
          trainerPackageKey={trainerPackageKey}
          selectedTrainerPackage={selectedTrainerPackage}
          onSelectTrainerPackage={selectTrainerPackage}
          trainers={trainers}
          selectedTrainerId={selectedTrainerId}
          selectedTrainer={selectedTrainer}
          onSelectTrainer={selectTrainer}
          memberName={memberName}
          onMemberNameChange={setMemberName}
          contact={contact}
          onContactChange={setContact}
          startDate={startDate}
          onStartDateChange={setStartDate}
          checkInWindow={checkInWindow}
          onCheckInWindowChange={setCheckInWindow}
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          passSubtotalFormatted={passSubtotalFormatted}
          trainerFeeFormatted={trainerFeeFormatted}
          formattedTotalDue={formattedTotalDue}
          feedbackMessage={feedbackMessage}
          onSubmit={handleSubmit}
        />

        {latestReceipt ? (
          <section
            aria-label="Booking pending confirmation"
            className="bg-surface-container dark:bg-surface-container border-2 border-primary dark:border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant dark:border-outline-variant pb-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <MaterialIcon
                  name="hourglass_top"
                  className="text-primary dark:text-primary text-headline-md"
                />
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                    Booking Submitted — Pending Activation
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                    Present this reference at the front desk. Your pass begins counting on the day the gym owner activates your membership.
                  </p>
                </div>
              </div>
              <StatusPill label={latestReceipt.record.status} tone="warning" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-6 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                  Booking ID
                </span>
                <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
                  {latestReceipt.record.id}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                  Member
                </span>
                <span className="font-body text-body-md text-on-surface dark:text-on-surface">
                  {latestReceipt.record.memberName}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                  Pass Type
                </span>
                <span className="font-body text-body-md text-on-surface dark:text-on-surface">
                  {latestReceipt.record.passType}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                  Personal Trainer
                </span>
                <span className="font-body text-body-md text-on-surface dark:text-on-surface">
                  {latestReceipt.record.trainerName ?? 'Floor Only'}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                  Activation Date
                </span>
                <span className="font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                  {latestReceipt.record.startDate}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                  Amount ({latestReceipt.paymentMethod})
                </span>
                <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
                  {latestReceipt.record.amountFormatted}
                </span>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <footer className="bg-surface-container dark:bg-surface-container border-t border-outline-variant dark:border-outline-variant py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-md">
          <Link
            to="/"
            className="font-display text-headline-sm italic font-black tracking-tight text-primary dark:text-primary uppercase"
          >
            {BRAND.name}
          </Link>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {BRAND.footerSchedule}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {BRAND.copyright}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default PublicBookingPage;
