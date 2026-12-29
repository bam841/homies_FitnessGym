import React from 'react';
import { DASHBOARD_OVERVIEW_COPY } from '../data/mockData';
import { useMembersFilter, type MemberFilterMode } from '../hooks/useMembersFilter';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { MaterialIcon } from '../components/MaterialIcon';
import { MemberTableRow } from '../components/MemberTableRow';
import { RenewMemberModal } from '../components/RenewMemberModal';
import { AdminTrainerAvailabilityPanel } from '../components/AdminTrainerAvailabilityPanel';

export interface MembersPageProps {
  readonly className?: string;
}

const FILTER_TABS: readonly { readonly key: MemberFilterMode; readonly label: string }[] = [
  { key: 'all', label: 'All Members' },
  { key: 'pending', label: 'Pending' },
  { key: 'active', label: 'Active' },
  { key: 'expiring', label: 'Expiring Soon' },
  { key: 'expired', label: 'Expired' },
];

export const MembersPage: React.FC<MembersPageProps> = ({ className = '' }) => {
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredMembers,
    countLabel,
    statusCounts,
    actionFeedback,
    clearActionFeedback,
    renewingMember,
    selectedPlanId,
    setSelectedPlanId,
    subscriptionOptions,
    previewNextExpiry,
    activateMember,
    openRenewModal,
    closeRenewModal,
    confirmRenewal,
    expireMember,
    setMemberStatus,
    trainers,
    toggleTrainerAvailability,
  } = useMembersFilter();

  return (
    <DashboardLayout
      searchPlaceholder="Search equipment, supplies, or transactions..."
      searchAriaLabel="Quick jump search"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className={`flex flex-col gap-gutter-lg ${className}`.trim()}>
        <PanelHeader
          title="Gym Members Directory"
          subtitle="Activate pending bookings, renew subscriptions, or expire member sessions. Memberships begin on the activation date."
        />

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <article className="bg-surface-container dark:bg-surface-container border border-primary dark:border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary dark:text-primary">
              Pending Activation
            </span>
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {statusCounts.pending}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Awaiting gym owner approval
            </span>
          </article>

          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Active Sessions
            </span>
            <span className="font-display text-headline-md text-primary dark:text-primary tabular-nums">
              {statusCounts.active}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Cleared for gym floor entry
            </span>
          </article>

          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Expiring Soon
            </span>
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {statusCounts.expiring}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Renewal recommended
            </span>
          </article>

          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Expired Sessions
            </span>
            <span className="font-display text-headline-md text-error dark:text-error tabular-nums">
              {statusCounts.expired}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Requires renewal to restore access
            </span>
          </article>
        </section>

        {actionFeedback ? (
          <div className="bg-surface-container-high dark:bg-surface-container-high border border-primary dark:border-primary rounded-md px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md">
            <span className="font-body text-body-sm text-primary dark:text-primary">
              {actionFeedback}
            </span>
            <button
              type="button"
              onClick={clearActionFeedback}
              className="font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        <section className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex-1 min-w-[240px] max-w-md relative flex items-center">
              <MaterialIcon
                name="search"
                className="text-on-surface-variant dark:text-on-surface-variant text-body-lg absolute left-gutter-md pointer-events-none"
              />
              <label htmlFor="member-search" className="sr-only">
                Search gym members
              </label>
              <input
                id="member-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search members by name, ID, or plan..."
                className="w-full bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface placeholder:text-on-surface-variant dark:placeholder:text-on-surface-variant focus:border-primary dark:focus:border-primary focus:ring-0"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-gutter-xs"
              role="tablist"
              aria-label="Filter members by status"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStatusFilter(tab.key)}
                    className={
                      isActive
                        ? 'px-gutter-md py-gutter-xs rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md'
                        : 'px-gutter-md py-gutter-xs rounded bg-surface-container-high dark:bg-surface-container-high text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface font-label text-label-md transition-colors duration-state-change'
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-outline-variant dark:border-outline-variant pb-gutter-sm">
            <span className="font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
              {countLabel}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Total Club Roster: {DASHBOARD_OVERVIEW_COPY.totalMembersFormatted}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant dark:border-outline-variant">
                  <th className="py-gutter-sm pr-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Member ID
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Name
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Plan
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Fee
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Activated On
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Session Ends
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Status
                  </th>
                  <th className="py-gutter-sm pl-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant dark:divide-outline-variant">
                {filteredMembers.map((member) => (
                  <MemberTableRow
                    key={member.id}
                    member={member}
                    onActivate={activateMember}
                    onRenew={openRenewModal}
                    onExpire={expireMember}
                    onStatusChange={setMemberStatus}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {filteredMembers.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant py-gutter-lg text-center">
              No members match your search query.
            </p>
          ) : null}
        </section>

        <AdminTrainerAvailabilityPanel
          trainers={trainers}
          onToggleAvailability={toggleTrainerAvailability}
        />
      </div>

      <RenewMemberModal
        member={renewingMember}
        options={subscriptionOptions}
        selectedPlanId={selectedPlanId}
        previewNextExpiry={previewNextExpiry}
        onSelectPlan={setSelectedPlanId}
        onCancel={closeRenewModal}
        onConfirm={confirmRenewal}
      />
    </DashboardLayout>
  );
};

export default MembersPage;
