import React from 'react';
import type { ClubMember, MemberStatus } from '../data/mockData';
import { StatusPill } from './StatusPill';
import { MaterialIcon } from './MaterialIcon';

export interface MemberTableRowProps {
  readonly member: ClubMember;
  readonly onActivate: (memberId: string) => void;
  readonly onRenew: (memberId: string) => void;
  readonly onExpire: (memberId: string) => void;
  readonly onStatusChange: (memberId: string, nextStatus: MemberStatus) => void;
}

const STATUS_META: Record<
  MemberStatus,
  { readonly label: string; readonly tone: 'primary' | 'warning' | 'error' }
> = {
  pending: { label: 'Pending', tone: 'warning' },
  active: { label: 'Active', tone: 'primary' },
  expiring: { label: 'Expiring Soon', tone: 'warning' },
  expired: { label: 'Expired', tone: 'error' },
};

export const MemberTableRow: React.FC<MemberTableRowProps> = ({
  member,
  onActivate,
  onRenew,
  onExpire,
  onStatusChange,
}) => {
  const statusInfo = STATUS_META[member.status];

  return (
    <tr>
      <td className="py-gutter-md pr-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
        {member.id}
      </td>
      <td className="py-gutter-md px-gutter-md">
        <div className="flex flex-col">
          <span className="font-body text-body-md text-on-surface dark:text-on-surface">
            {member.name}
          </span>
          {member.bookingId ? (
            <span className="font-mono text-body-sm text-on-surface-variant dark:text-on-surface-variant tabular-nums">
              {member.bookingId}
            </span>
          ) : null}
        </div>
      </td>
      <td className="py-gutter-md px-gutter-md">
        <div className="flex flex-col">
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {member.plan}
          </span>
          {member.trainerName ? (
            <span className="font-label text-label-sm text-primary dark:text-primary">
              + {member.trainerName}
            </span>
          ) : null}
        </div>
      </td>
      <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
        {member.monthlyFeeFormatted}
      </td>
      <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
        {member.activatedOn ?? '—'}
      </td>
      <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
        {member.sessionEnds}
      </td>
      <td className="py-gutter-md px-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <StatusPill label={statusInfo.label} tone={statusInfo.tone} />
          <label htmlFor={`status-${member.id}`} className="sr-only">
            Change status for {member.name}
          </label>
          <select
            id={`status-${member.id}`}
            value={member.status}
            onChange={(event) => onStatusChange(member.id, event.target.value as MemberStatus)}
            className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant focus:border-primary dark:focus:border-primary focus:ring-0"
          >
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="expiring">Expiring Soon</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </td>
      <td className="py-gutter-md pl-gutter-md text-right">
        <div className="inline-flex items-center justify-end gap-gutter-xs">
          {member.status === 'pending' ? (
            <button
              type="button"
              onClick={() => onActivate(member.id)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary hover:bg-on-primary-container dark:hover:bg-on-primary-container font-label text-label-sm transition-colors duration-state-change"
            >
              <MaterialIcon name="verified" className="text-body-sm" />
              <span>Activate</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRenew(member.id)}
              className={
                member.status === 'expired'
                  ? 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary hover:bg-on-primary-container dark:hover:bg-on-primary-container font-label text-label-sm transition-colors duration-state-change'
                  : 'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-primary dark:border-primary text-primary dark:text-primary hover:bg-primary dark:hover:bg-primary hover:text-on-primary dark:hover:text-on-primary font-label text-label-sm transition-colors duration-state-change'
              }
            >
              <MaterialIcon name="autorenew" className="text-body-sm" />
              <span>Renew</span>
            </button>
          )}

          {member.status !== 'expired' ? (
            <button
              type="button"
              onClick={() => onExpire(member.id)}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-error dark:border-error text-error dark:text-error hover:bg-error dark:hover:bg-error hover:text-on-error dark:hover:text-on-error font-label text-label-sm transition-colors duration-state-change"
            >
              <MaterialIcon name="event_busy" className="text-body-sm" />
              <span>Expire</span>
            </button>
          ) : null}
        </div>
      </td>
    </tr>
  );
};

export default MemberTableRow;
