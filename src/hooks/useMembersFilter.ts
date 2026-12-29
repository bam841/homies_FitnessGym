import { useState, useMemo, useCallback } from 'react';
import {
  SUBSCRIPTION_OPTIONS,
  type ClubMember,
  type MemberStatus,
  type SubscriptionOption,
  type PersonalTrainer,
} from '../data/mockData';
import {
  useBookingsContext,
  getTodayIsoDate,
  addDaysToIsoDate,
} from '../context/BookingsContext';

export type MemberFilterMode = 'all' | MemberStatus;

export interface MemberStatusCounts {
  readonly pending: number;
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
  readonly activateMember: (memberId: string) => void;
  readonly openRenewModal: (memberId: string) => void;
  readonly closeRenewModal: () => void;
  readonly confirmRenewal: () => void;
  readonly expireMember: (memberId: string) => void;
  readonly setMemberStatus: (memberId: string, nextStatus: MemberStatus) => void;
  readonly trainers: readonly PersonalTrainer[];
  readonly toggleTrainerAvailability: (trainerId: string) => void;
}

function matchPlanIdForMember(planName: string): string {
  const found = SUBSCRIPTION_OPTIONS.find(
    (option) => option.name.toLowerCase() === planName.toLowerCase()
  );
  return found ? found.id : 'monthly-regular';
}

export function useMembersFilter(): UseMembersFilterResult {
  const {
    members,
    trainers,
    activateMember: activateMemberInContext,
    renewMemberWithPlan,
    expireMember: expireMemberInContext,
    setMemberPendingOrExpiring,
    toggleTrainerAvailability: toggleTrainerInContext,
  } = useBookingsContext();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<MemberFilterMode>('all');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [renewingMemberId, setRenewingMemberId] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('monthly-regular');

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
    const todayIso = getTodayIsoDate();
    const baseDate =
      renewingMember.status === 'active' &&
      renewingMember.sessionEnds > todayIso &&
      /^\d{4}-\d{2}-\d{2}$/.test(renewingMember.sessionEnds)
        ? renewingMember.sessionEnds
        : todayIso;
    return addDaysToIsoDate(baseDate, selectedPlan.durationDays);
  }, [renewingMember, selectedPlan]);

  const activateMember = useCallback(
    (memberId: string) => {
      const result = activateMemberInContext(memberId);
      if (result) {
        setActionFeedback(
          `Activated ${result.member.name} (${result.member.id}) on ${result.activatedOn} — ${result.member.plan} active through ${result.sessionEnds}.`
        );
      }
    },
    [activateMemberInContext]
  );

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
    const result = renewMemberWithPlan(renewingMember.id, selectedPlan);
    if (result) {
      setActionFeedback(
        `Renewed ${result.member.name} (${result.member.id}) on ${selectedPlan.name} (${selectedPlan.feeFormatted}) starting ${result.activatedOn} — active through ${result.sessionEnds}.`
      );
    }
    setRenewingMemberId(null);
  }, [renewingMember, selectedPlan, renewMemberWithPlan]);

  const expireMember = useCallback(
    (memberId: string) => {
      const updated = expireMemberInContext(memberId);
      if (updated) {
        setActionFeedback(`Marked ${updated.name} (${updated.id}) session as Expired.`);
      }
    },
    [expireMemberInContext]
  );

  const setMemberStatus = useCallback(
    (memberId: string, nextStatus: MemberStatus) => {
      const target = members.find((member) => member.id === memberId);
      if (!target) {
        return;
      }
      if (nextStatus === 'active') {
        if (target.status === 'pending') {
          activateMember(memberId);
        } else {
          openRenewModal(memberId);
        }
        return;
      }
      if (nextStatus === 'expired') {
        expireMember(memberId);
        return;
      }
      const updated = setMemberPendingOrExpiring(memberId, nextStatus);
      if (updated) {
        setActionFeedback(
          nextStatus === 'pending'
            ? `Set ${updated.name} (${updated.id}) back to Pending Activation.`
            : `Updated ${updated.name} (${updated.id}) status to Expiring Soon.`
        );
      }
    },
    [members, activateMember, openRenewModal, expireMember, setMemberPendingOrExpiring]
  );

  const clearActionFeedback = useCallback(() => {
    setActionFeedback(null);
  }, []);

  const toggleTrainerAvailability = useCallback(
    (trainerId: string) => {
      const updated = toggleTrainerInContext(trainerId);
      if (updated) {
        setActionFeedback(
          `${updated.name} is now marked ${updated.available ? 'Available for bookings' : 'Fully Booked (Unavailable)'}.`
        );
      }
    },
    [toggleTrainerInContext]
  );

  const statusCounts = useMemo<MemberStatusCounts>(() => {
    return members.reduce(
      (acc, member) => ({
        pending: acc.pending + (member.status === 'pending' ? 1 : 0),
        active: acc.active + (member.status === 'active' ? 1 : 0),
        expiring: acc.expiring + (member.status === 'expiring' ? 1 : 0),
        expired: acc.expired + (member.status === 'expired' ? 1 : 0),
      }),
      { pending: 0, active: 0, expiring: 0, expired: 0 }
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
        `${member.id} ${member.name} ${member.plan} ${member.activatedOn ?? 'pending'} ${member.sessionEnds} ${member.status}`.toLowerCase();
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
    activateMember,
    openRenewModal,
    closeRenewModal,
    confirmRenewal,
    expireMember,
    setMemberStatus,
    trainers,
    toggleTrainerAvailability,
  };
}
