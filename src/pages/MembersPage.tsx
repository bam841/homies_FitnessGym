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
  const [search, setSearch] = useState('');
  const today = manilaDate.format(new Date());

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void Promise.all([
      supabase.from('members').select('user_id,registered_at,users(full_name,email)')
        .order('registered_at', { ascending: false }).limit(100).abortSignal(controller.signal),
      supabase.from('memberships').select('member_id,start_date,end_date,membership_plans(kind)')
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

  const filtered = members.filter((member) => [member.users?.full_name, member.users?.email]
    .some((value) => value?.toLowerCase().includes(search.trim().toLowerCase())));

  return (
    <DashboardLayout searchPlaceholder="Search by name or email" searchAriaLabel="Search members" searchValue={search} onSearchChange={setSearch}>
      <div className="grid gap-gutter-lg">
        <PanelHeader title="Gym members directory" subtitle="View official members and their current gym access." />
        <Link to="/admin/bookings" className="justify-self-start text-primary underline">Review pending pass payments</Link>
        {loading && <p role="status">Loading members…</p>}
        {error && <p role="alert" className="text-error">The members directory could not be loaded.</p>}
        {!loading && !error && (
          <section className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
            {filtered.length ? <table className="w-full text-left">
              <thead><tr><th scope="col">Member</th><th scope="col">Annual membership</th><th scope="col">Gym access</th></tr></thead>
              <tbody>
                {filtered.map((member) => {
                  const active = terms.filter((term) => term.member_id === member.user_id && term.end_date > today);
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
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

export default MembersPage;
