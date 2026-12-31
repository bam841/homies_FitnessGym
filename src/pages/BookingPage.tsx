import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { StatusPill } from '../components/StatusPill';
import { TrainingRequests } from '../components/TrainingRequests';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';

interface PassRequest {
  id: string;
  plan_name: string;
  price: number;
  approved_at: string | null;
  users: { full_name: string; email: string } | null;
}

export function BookingPage() {
  const [rows, setRows] = useState<PassRequest[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PassRequest>();
  const [working, setWorking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('pass_requests').select('id, plan_name, price, approved_at, users(full_name, email)')
      .order('created_at', { ascending: false }).limit(100).abortSignal(controller.signal)
      .then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        setLoading(false);
        if (failure) setError('The booking ledger could not be loaded.');
        else setRows((data ?? []) as unknown as PassRequest[]);
      });
    return () => controller.abort();
  }, []);

  async function approve() {
    if (!supabase || !selected || working) return;
    setWorking(true);
    setError('');
    try {
      const { error: failure } = await supabase.rpc('approve_gym_pass', { p_request_id: selected.id });
      if (failure) {
        setError(failure.code === 'P0001' ? failure.message : 'Payment could not be confirmed. Try again.');
        return;
      }
      setRows((items) => items.map((item) => item.id === selected.id
        ? { ...item, approved_at: new Date().toISOString() } : item));
      setSelected(undefined);
    } finally {
      setWorking(false);
    }
  }

  const terms = search.trim().toLowerCase();
  const matches = rows.filter((row) => [row.id, row.plan_name, row.users?.full_name, row.users?.email]
    .some((value) => value?.toLowerCase().includes(terms)));

  return (
    <DashboardLayout searchPlaceholder="Search by customer, email, or reference" searchAriaLabel="Search bookings"
      searchValue={search} onSearchChange={setSearch}>
      <div className="grid gap-gutter-lg">
        <PanelHeader title="Pass and trainer bookings" subtitle="Confirm payment after receiving it in person." />
        {selected && (
          <section aria-label="Confirm in-person payment" className="grid gap-gutter-sm rounded-md border border-primary bg-surface-container p-gutter-lg">
            <h2 className="font-headline text-headline-sm">Confirm in-person payment</h2>
            <p>Confirm {formatPeso(selected.price)} received for {selected.users?.full_name ?? 'this customer'} · {selected.plan_name}.</p>
            <div className="flex flex-wrap gap-gutter-md">
              <button autoFocus type="button" onClick={() => setSelected(undefined)} disabled={working} className="rounded border border-outline-variant px-gutter-md py-gutter-sm">Cancel</button>
              <button type="button" disabled={working} onClick={() => void approve()}
                className="rounded bg-primary px-gutter-md py-gutter-sm text-on-primary disabled:opacity-60">{working ? 'Confirming…' : 'Confirm payment'}</button>
            </div>
          </section>
        )}
        {error && <p role="alert" className="text-error">{error}</p>}
        <section className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          {loading ? <p role="status">Loading bookings…</p> : matches.length ? (
            <table className="w-full text-left">
              <thead><tr><th scope="col">Customer</th><th scope="col">Pass</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
              <tbody>
                {matches.map((row) => (
                  <tr key={row.id} className="border-t border-outline-variant">
                    <td className="py-gutter-sm pr-gutter-sm">
                      <p>{row.users?.full_name}</p><p className="text-body-sm text-on-surface-variant">{row.users?.email}</p>
                      <p className="break-all font-mono text-label-sm">{row.id}</p>
                    </td>
                    <td className="pr-gutter-sm">{row.plan_name}</td><td className="pr-gutter-sm tabular-nums">{formatPeso(row.price)}</td>
                    <td className="pr-gutter-sm"><StatusPill label={row.approved_at ? 'Approved' : 'Pending payment'} tone={row.approved_at ? 'primary' : 'warning'} /></td>
                    <td>{!row.approved_at && <button type="button" onClick={() => setSelected(row)} disabled={working}
                      className="whitespace-nowrap text-primary underline">Review payment</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : !error && <p>No matching pass requests.</p>}
        </section>
        <TrainingRequests mode="admin" />
      </div>
    </DashboardLayout>
  );
}

export default BookingPage;
