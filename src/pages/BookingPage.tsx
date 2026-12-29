import React from 'react';
import { Link } from 'react-router-dom';
import { useMembershipBooking } from '../hooks/useMembershipBooking';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { BookingPanelContent } from '../components/BookingPanelContent';
import { StatusPill } from '../components/StatusPill';

export interface BookingPageProps {
  readonly className?: string;
}

export const BookingPage: React.FC<BookingPageProps> = ({ className = '' }) => {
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
    bookings,
    searchQuery,
    setSearchQuery,
    handleSubmit,
  } = useMembershipBooking();

  return (
    <DashboardLayout
      searchPlaceholder="Search member bookings, passes, or trainers..."
      searchAriaLabel="Search bookings"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className={`flex flex-col gap-gutter-lg ${className}`.trim()}>
        <PanelHeader
          title="Membership & Trainer Booking"
          subtitle="Book Daily, Monthly, or Yearly Homies passes with optional Personal Trainer packages."
        />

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

        <section className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
              Recent Membership Bookings
            </h2>
            <Link
              to="/dashboard/members"
              className="font-label text-label-md text-primary dark:text-primary hover:underline"
            >
              Activate pending passes in Members →
            </Link>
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
                    Trainer
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Activated Date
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
                    <td className="py-gutter-md px-gutter-md">
                      {booking.trainerName ? (
                        <div className="flex flex-col">
                          <span className="font-body text-body-sm text-primary dark:text-primary">
                            {booking.trainerName}
                          </span>
                          {booking.trainerPackageLabel ? (
                            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                              {booking.trainerPackageLabel}
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                          Floor only
                        </span>
                      )}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                      {booking.startDate}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
                      {booking.amountFormatted}
                    </td>
                    <td className="py-gutter-md pl-gutter-md text-right">
                      <StatusPill
                        label={booking.status}
                        tone={booking.status === 'Pending' ? 'warning' : 'primary'}
                      />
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
