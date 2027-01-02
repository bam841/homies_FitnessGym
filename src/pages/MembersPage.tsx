import { PortalSkeleton } from '../components/PortalSkeleton';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { StatusPill } from '../components/StatusPill';
import { supabase } from '../lib/supabase';

interface MemberRow {
  user_id: string;
  registered_at: string;
  users: { full_name: string; email: string } | null;
}

interface Term {
  member_id: string;
  starts_at: string | null;
  expires_at: string | null;
  start_date: string;
  end_date: string;
  membership_plans: { kind: string } | null;
}

const manilaDate = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Manila' });

export function MembersPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter,setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const today = manilaDate.format(new Date());

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void Promise.all([
      supabase.from('members').select('user_id,registered_at,users(full_name,email)')
        .order('registered_at', { ascending: false }).limit(100).abortSignal(controller.signal),
      supabase.from('memberships').select('member_id,start_date,end_date,starts_at,expires_at,membership_plans(kind)')
        .eq('status', 'active').gte('end_date', today).lte('start_date', today).abortSignal(controller.signal),
    ]).then(([directory, activeTerms]) => {
      if (controller.signal.aborted) return;
      setLoading(false);
      if (directory.error || activeTerms.error) setError(true);
      else {
        setMembers((directory.data ?? []) as unknown as MemberRow[]);
        setTerms((activeTerms.data ?? []) as unknown as Term[]);
      }
    });
    return () => controller.abort();
  }, [today]);

  const filtered = members.filter((member) => {
    const active = terms.filter((term) => term.member_id===member.user_id && (term.expires_at ? Date.parse(term.expires_at)>Date.now() : term.end_date>today));
    const expiring = active.some((term)=>Date.parse(term.expires_at??(term.end_date+'T00:00:00+08:00'))-Date.now()<=3*86400000);
    return [member.users?.full_name,member.users?.email].some((value)=>value?.toLowerCase().includes(search.trim().toLowerCase()))
      && (statusFilter==='all'||statusFilter==='active'&&active.length>0||statusFilter==='expiring'&&expiring);
  });

  return (
    <DashboardLayout searchPlaceholder="Search by name or email" searchAriaLabel="Search members" searchValue={search} onSearchChange={setSearch}>
      <div className="grid gap-gutter-lg">
        <PanelHeader title="Gym Members Directory" subtitle="View official members and their current gym access." />

        {loading && <PortalSkeleton label="Loading members…" />}
        {error && <p role="alert" className="text-error">The members directory could not be loaded.</p>}
        {!loading && !error && (
          <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
            <div className="flex flex-wrap justify-between gap-gutter-sm">
              <label className="w-full sm:w-96"><span className="sr-only">Filter roster by name or email</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search members by name or email…" className="w-full rounded border-outline-variant bg-surface text-body-md" /></label>
              <div role="group" aria-label="Member status filter" className="flex items-center gap-gutter-xs">
                {['all','active','expiring'].map(value=><button key={value} type="button" aria-pressed={statusFilter===value} onClick={()=>setStatusFilter(value)}
                  className={`rounded px-gutter-sm py-gutter-xs text-label-sm ${statusFilter===value?'bg-primary text-on-primary':'bg-surface-container-high'}`}>{value==='all'?'All Members':value==='active'?'Active':'Expiring Soon'}</button>)}
              </div>
            </div>
            <div className="flex flex-wrap justify-between gap-gutter-sm text-body-sm text-on-surface-variant"><span>Showing {filtered.length} of {members.length} members</span><Link to="/admin/bookings" className="text-primary hover:underline">Review pending pass payments</Link></div>
            <div className="overflow-x-auto">
            {filtered.length ? <table className="w-full min-w-[640px] text-left">
              <thead><tr><th scope="col">Member</th><th scope="col">Annual membership</th><th scope="col">Gym access</th></tr></thead>
              <tbody>
                {filtered.map((member) => {
                  const now = Date.now();
                  const active = terms.filter((term) => term.member_id === member.user_id
                    && (term.starts_at ? Date.parse(term.starts_at) <= now : term.start_date <= today)
                    && (term.expires_at ? Date.parse(term.expires_at) > now : term.end_date > today));
                  const annual = active.find((term) => term.membership_plans?.kind === 'annual');
                  const gym = active.find((term) => ['daily', 'monthly'].includes(term.membership_plans?.kind ?? ''));
                  return (
                    <tr key={member.user_id} className="border-t border-outline-variant">
                      <td className="py-gutter-sm pr-gutter-md"><p>{member.users?.full_name}</p><p className="text-on-surface-variant">{member.users?.email}</p></td>
                      <td className="pr-gutter-md"><StatusPill label={annual ? `Active · Expires ${annual.end_date}` : 'Expired'} tone={annual ? 'primary' : 'warning'} /></td>
                      <td>{gym ? `Expires ${gym.end_date}` : 'No active pass'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table> : <p>No matching members.</p>}
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

export default MembersPage;
