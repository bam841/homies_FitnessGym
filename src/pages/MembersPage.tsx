import React from 'react';
import { DASHBOARD_OVERVIEW_COPY } from '../data/mockData';
import { useMembersFilter, type MemberFilterMode } from '../hooks/useMembersFilter';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { MaterialIcon } from '../components/MaterialIcon';
import { StatusPill } from '../components/StatusPill';

export interface MembersPageProps {
  readonly className?: string;
}

const FILTER_TABS: readonly { readonly key: MemberFilterMode; readonly label: string }[] = [
  { key: 'all', label: 'All Members' },
  { key: 'active', label: 'Active' },
  { key: 'expiring', label: 'Expiring Soon' },
];

export const MembersPage: React.FC<MembersPageProps> = ({ className = '' }) => {
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredMembers,
    countLabel,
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
          subtitle="Search and manage all active, expiring, and frozen gymnasium memberships."
        />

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
                    Monthly Fee
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Last Check-in
                  </th>
                  <th className="py-gutter-sm pl-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant text-right">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant dark:divide-outline-variant">
                {filteredMembers.map((member) => (
                  <tr key={member.id}>
                    <td className="py-gutter-md pr-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                      {member.id}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface dark:text-on-surface">
                      {member.name}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                      {member.plan}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
                      {member.monthlyFeeFormatted}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                      {member.lastCheckIn}
                    </td>
                    <td className="py-gutter-md pl-gutter-md text-right">
                      <StatusPill
                        label={member.status === 'expiring' ? 'Expiring Soon' : 'Active'}
                        tone={member.status === 'expiring' ? 'error' : 'primary'}
                      />
                    </td>
                  </tr>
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
      </div>
    </DashboardLayout>
  );
};

export default MembersPage;
