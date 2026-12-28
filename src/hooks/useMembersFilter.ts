import { useState, useMemo } from 'react';
import { CLUB_MEMBERS, type ClubMember } from '../data/mockData';

export type MemberFilterMode = 'all' | 'active' | 'expiring';

export interface UseMembersFilterResult {
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
  readonly statusFilter: MemberFilterMode;
  readonly setStatusFilter: (mode: MemberFilterMode) => void;
  readonly filteredMembers: readonly ClubMember[];
  readonly countLabel: string;
}

export function useMembersFilter(): UseMembersFilterResult {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<MemberFilterMode>('all');

  const filteredMembers = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return CLUB_MEMBERS.filter((member) => {
      const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = `${member.id} ${member.name} ${member.plan} ${member.lastCheckIn}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [searchQuery, statusFilter]);

  const countLabel = `Showing ${filteredMembers.length} ${
    filteredMembers.length === 1 ? 'member' : 'members'
  }`;

  return {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredMembers,
    countLabel,
  };
}
