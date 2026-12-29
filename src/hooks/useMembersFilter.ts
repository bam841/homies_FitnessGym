import { useState, useMemo, useCallback } from 'react';
import {
  CLUB_MEMBERS,
  SUBSCRIPTION_OPTIONS,
  type ClubMember,
  type MemberStatus,
  type SubscriptionOption,
} from '../data/mockData';

export type MemberFilterMode = 'all' | MemberStatus;

export interface MemberStatusCounts {
  readonly active: number;
  readonly expiring: number;
  readonly expired: number;
}

export interface UseMembersFilterResult {
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
  readonly statusFilter: MemberFilterMode;
  readonly setStatusFilter: (mode: MemberFilterMode) => void;
  readonly filteredMembers: readonly ClubMember[];
  readonly countLabel: string;
  readonly statusCounts: MemberStatusCounts;
  readonly actionFeedback: string | null;
  readonly clearActionFeedback: () => void;
  readonly renewingMember: ClubMember | null;
  readonly selectedPlanId: string;
  readonly setSelectedPlanId: (planId: string) => void;
  readonly subscriptionOptions: readonly SubscriptionOption[];
  readonly previewNextExpiry: string;
  readonly openRenewModal: (memberId: string) => void;
  readonly closeRenewModal: () => void;
  readonly confirmRenewal: () => void;
  readonly expireMember: (memberId: string) => void;
  readonly setMemberStatus: (memberId: string, nextStatus: MemberStatus) => void;
}

const STORAGE_KEY = 'homies_fitness_members_v1';

function loadInitialMembers(): readonly ClubMember[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return CLUB_MEMBERS;
    }
    const parsed = JSON.parse(raw) as ClubMember[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return CLUB_MEMBERS;
}

function saveMembers(members: readonly ClubMember[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function computeNextExpiry(baseDateStr: string, durationDays: number): string {
  const parsed = new Date(baseDateStr);
  const nowRef = new Date('2026-12-29');
  const reference = Number.isNaN(parsed.getTime()) ? nowRef : parsed;
  const start = reference > nowRef ? reference : nowRef;
  const next = new Date(start.getTime() + durationDays * 24 * 60 * 60 * 1000);
  return next.toISOString().slice(0, 10);
}

function matchPlanIdForMember(planName: string): string {
  const found = SUBSCRIPTION_OPTIONS.find(
    (option) => option.name.toLowerCase() === planName.toLowerCase()
  );
  return found ? found.id : 'all-access-pro';
}

export function useMembersFilter(): UseMembersFilterResult {
  const [members, setMembers] = useState<readonly ClubMember[]>(loadInitialMembers);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<MemberFilterMode>('all');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [renewingMemberId, setRenewingMemberId] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('all-access-pro');

  const updateMemberList = useCallback(
    (updater: (prev: readonly ClubMember[]) => readonly ClubMember[]) => {
      setMembers((prev) => {
        const next = updater(prev);
        saveMembers(next);
        return next;
      });
    },
    []
  );

  const renewingMember = useMemo(() => {
    if (!renewingMemberId) {
      return null;
    }
    return members.find((member) => member.id === renewingMemberId) ?? null;
  }, [members, renewingMemberId]);

  const selectedPlan = useMemo(() => {
    return (
      SUBSCRIPTION_OPTIONS.find((option) => option.id === selectedPlanId) ??
      SUBSCRIPTION_OPTIONS[SUBSCRIPTION_OPTIONS.length - 1]
    );
  }, [selectedPlanId]);

  const previewNextExpiry = useMemo(() => {
    if (!renewingMember) {
      return '';
    }
    return computeNextExpiry(renewingMember.sessionEnds, selectedPlan.durationDays);
  }, [renewingMember, selectedPlan]);

  const openRenewModal = useCallback(
    (memberId: string) => {
      const target = members.find((member) => member.id === memberId);
      if (!target) {
        return;
      }
      setSelectedPlanId(matchPlanIdForMember(target.plan));
      setRenewingMemberId(memberId);
    },
    [members]
  );

  const closeRenewModal = useCallback(() => {
    setRenewingMemberId(null);
  }, []);

  const confirmRenewal = useCallback(() => {
    if (!renewingMember) {
      return;
    }
    const nextExpiry = computeNextExpiry(renewingMember.sessionEnds, selectedPlan.durationDays);
    updateMemberList((prev) =>
      prev.map((member) => {
        if (member.id !== renewingMember.id) {
          return member;
        }
        return {
          ...member,
          plan: selectedPlan.name,
          monthlyFeeFormatted: selectedPlan.feeFormatted,
          status: 'active',
          sessionEnds: nextExpiry,
        };
      })
    );
    setActionFeedback(
      `Renewed ${renewingMember.name} (${renewingMember.id}) on ${selectedPlan.name} (${selectedPlan.feeFormatted}) — active through ${nextExpiry}.`
    );
    setRenewingMemberId(null);
  }, [renewingMember, selectedPlan, updateMemberList]);

  const expireMember = useCallback(
    (memberId: string) => {
      let feedback = '';
      updateMemberList((prev) =>
        prev.map((member) => {
          if (member.id !== memberId) {
            return member;
          }
          feedback = `Marked ${member.name} (${member.id}) session as Expired.`;
          return {
            ...member,
            status: 'expired',
            sessionEnds: 'Expired',
          };
        })
      );
      if (feedback) {
        setActionFeedback(feedback);
      }
    },
    [updateMemberList]
  );

  const setMemberStatus = useCallback(
    (memberId: string, nextStatus: MemberStatus) => {
      if (nextStatus === 'active') {
        openRenewModal(memberId);
        return;
      }
      if (nextStatus === 'expired') {
        expireMember(memberId);
        return;
      }
      let feedback = '';
      updateMemberList((prev) =>
        prev.map((member) => {
          if (member.id !== memberId) {
            return member;
          }
          feedback = `Updated ${member.name} (${member.id}) status to Expiring Soon.`;
          return {
            ...member,
            status: 'expiring',
            sessionEnds: '2026-12-31',
          };
        })
      );
      if (feedback) {
        setActionFeedback(feedback);
      }
    },
    [openRenewModal, expireMember, updateMemberList]
  );

  const clearActionFeedback = useCallback(() => {
    setActionFeedback(null);
  }, []);

  const statusCounts = useMemo<MemberStatusCounts>(() => {
    return members.reduce(
      (acc, member) => ({
        active: acc.active + (member.status === 'active' ? 1 : 0),
        expiring: acc.expiring + (member.status === 'expiring' ? 1 : 0),
        expired: acc.expired + (member.status === 'expired' ? 1 : 0),
      }),
      { active: 0, expiring: 0, expired: 0 }
    );
  }, [members]);

  const filteredMembers = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack =
        `${member.id} ${member.name} ${member.plan} ${member.lastCheckIn} ${member.sessionEnds} ${member.status}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [members, searchQuery, statusFilter]);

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
    statusCounts,
    actionFeedback,
    clearActionFeedback,
    renewingMember,
    selectedPlanId,
    setSelectedPlanId,
    subscriptionOptions: SUBSCRIPTION_OPTIONS,
    previewNextExpiry,
    openRenewModal,
    closeRenewModal,
    confirmRenewal,
    expireMember,
    setMemberStatus,
  };
}
