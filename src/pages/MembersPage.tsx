import { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { PortalSkeleton } from '../components/PortalSkeleton';
import { StatusPill } from '../components/StatusPill';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';

interface MemberRow {
  user_id: string;
  display_id?: string;
  registered_at: string;
  users: { full_name: string; email: string } | null;
}

interface Term {
  member_id: string;
  starts_at: string | null;
  expires_at: string | null;
  start_date: string;
  end_date: string;
  membership_plans: { kind: string; name: string; price: number } | null;
}

interface CheckIn {
  member_id: string;
  checked_in_at: string;
}

const manilaDate = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Manila' });
const checkInLabel = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' });

export function MembersPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expiring'>('all');
  const [search, setSearch] = useState('');
  const today = manilaDate.format(new Date());

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    const controller = new AbortController();
    void Promise.all([
      supabase.from('members').select('user_id,registered_at,users(full_name,email)')
        .order('registered_at', { ascending: false }).limit(100).abortSignal(controller.signal),
      supabase.from('memberships').select('member_id,start_date,end_date,starts_at,expires_at,membership_plans(kind,name,price)')
        .eq('status', 'active').gte('end_date', today).lte('start_date', today).abortSignal(controller.signal),
      supabase.from('check_in_logs').select('member_id,checked_in_at')
        .order('checked_in_at', { ascending: false }).limit(500).abortSignal(controller.signal),
    ]).then(([directory, activeTerms, recentCheckIns]) => {
      if (controller.signal.aborted) return;
      setLoading(false);
      if (directory.error || activeTerms.error || recentCheckIns.error) { setError(true); return; }
      setMembers((directory.data ?? []) as unknown as MemberRow[]);
      setTerms((activeTerms.data ?? []) as unknown as Term[]);
      setCheckIns((recentCheckIns.data ?? []) as CheckIn[]);
    });
    return () => controller.abort();
  }, [today]);

  const rows = useMemo(() => members.map(member => {
    const now = Date.now();
    const active = terms.filter(term => term.member_id === member.user_id
      && (term.starts_at ? Date.parse(term.starts_at) <= now : term.start_date <= today)
      && (term.expires_at ? Date.parse(term.expires_at) > now : term.end_date > today));
    const access = active.find(term => ['daily', 'monthly'].includes(term.membership_plans?.kind ?? ''));
    const current = access ?? active[0];
    const expiresAt = current?.expires_at ? Date.parse(current.expires_at) : current ? Date.parse(`${current.end_date}T00:00:00+08:00`) : undefined;
    const expiring = expiresAt !== undefined && expiresAt - now <= 3 * 86400000;
    const lastCheckIn = checkIns.find(checkIn => checkIn.member_id === member.user_id);
    return { member, current, expiring, lastCheckIn };
  }), [members, terms, checkIns, today]);

  const filtered = rows.filter(({ member, current, expiring }) => {
    const query = search.trim().toLowerCase();
    const matches = [member.user_id, member.display_id, member.users?.full_name, member.users?.email, current?.membership_plans?.name]
      .some(value => value?.toLowerCase().includes(query));
    return matches && (statusFilter === 'all' || statusFilter === 'active' && Boolean(current) || statusFilter === 'expiring' && expiring);
  });

  return (
    <DashboardLayout searchPlaceholder="Search equipment, supplies, or transactions…">
      <div className="grid gap-gutter-lg">
        <PanelHeader title="Gym Members Directory" subtitle="Search and manage all active, expiring, and frozen gymnasium memberships." />
        {loading && <PortalSkeleton label="Loading members…" />}
        {error && <p role="alert" className="text-error">The members directory could not be loaded.</p>}
        {!loading && !error && <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <label className="relative w-full sm:w-[448px]">
              <span className="sr-only">Search members by name, ID, or plan</span>
              <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search members by name, ID, or plan…" className="w-full rounded border-outline-variant bg-surface text-body-md" />
            </label>
            <div role="group" aria-label="Member status filter" className="flex flex-wrap items-center gap-gutter-xs">
              {(['all','active','expiring'] as const).map(value => <button key={value} type="button" aria-pressed={statusFilter === value} onClick={() => setStatusFilter(value)}
                className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm ${statusFilter === value ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'}`}>
                {value === 'all' ? 'All Members' : value === 'active' ? 'Active' : 'Expiring Soon'}
              </button>)}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm text-body-sm text-on-surface-variant">
            <span>Showing {filtered.length} members</span><span>Total Club Roster: {members.length.toLocaleString('en-PH')}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left">
              <thead><tr><th scope="col">Member ID</th><th scope="col">Name</th><th scope="col">Plan</th><th scope="col">Monthly Fee</th><th scope="col">Last Check-in</th><th scope="col">Status</th></tr></thead>
              <tbody>{filtered.map(({ member, current, expiring, lastCheckIn }) => <tr key={member.user_id} className="border-t border-outline-variant">
                <td className="font-mono text-body-sm text-on-surface-variant" title={member.user_id}>{member.display_id ?? member.user_id.slice(0, 8).toUpperCase()}</td>
                <td className="font-medium">{member.users?.full_name || 'Unnamed member'}</td>
                <td className="text-on-surface-variant">{current?.membership_plans?.name ?? '—'}</td>
                <td className="font-mono tabular-nums">{current?.membership_plans?.kind === 'monthly' ? formatPeso(current.membership_plans.price) : '—'}</td>
                <td className="text-on-surface-variant">{lastCheckIn ? checkInLabel.format(new Date(lastCheckIn.checked_in_at)) : '—'}</td>
                <td><StatusPill label={!current ? 'Expired' : expiring ? 'Expiring Soon' : 'Active'} tone={!current || expiring ? 'warning' : 'primary'} /></td>
              </tr>)}</tbody>
            </table>
            {!filtered.length && <p className="py-gutter-lg text-on-surface-variant">No matching members.</p>}
          </div>
        </section>}
      </div>
    </DashboardLayout>
  );
}

export default MembersPage;
