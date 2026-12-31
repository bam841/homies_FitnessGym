import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface CheckIn {
  status: 'checked_in' | 'reentry' | 'invalid_qr' | 'not_found' | 'no_active_pass';
  name?: string;
}

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const messages: Record<CheckIn['status'], string> = {
  checked_in: 'Check-in recorded.',
  reentry: 'Already checked in today. Re-entry allowed.',
  invalid_qr: 'QR code expired or invalid. Ask the member to refresh their pass.',
  not_found: 'No account matches that email.',
  no_active_pass: 'No active gym pass for this customer.',
};

export function CheckInPage() {
  const { profile } = useAuth();
  const [input, setInput] = useState('');
  const [camera, setCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);
  const inFlight = useRef(false);
  const lastScan = useRef({ value: '', time: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  async function checkIn(value: string) {
    const text = value.trim();
    if (!supabase || inFlight.current || !text) return;
    if (!uuid.test(text) && !text.includes('@')) {
      setMessage('Enter a gym QR code or a registered email address.');
      return;
    }
    inFlight.current = true;
    setWorking(true);
    setMessage('');
    try {
      const { data, error } = await supabase.rpc('check_in_gym_customer', uuid.test(text)
        ? { p_token: text } : { p_email: text });
      if (error) setMessage('Check-in could not be completed. Try again.');
      else {
        const result = data as CheckIn;
        setMessage(result.name ? `${result.name}. ${messages[result.status]}` : messages[result.status]);
        setInput('');
      }
    } finally {
      inFlight.current = false;
      setWorking(false);
      if (!camera) inputRef.current?.focus();
    }
  }

  useEffect(() => {
    if (!camera) return;
    let cancelled = false;
    let cleanup: (() => Promise<void>) | undefined;

    void (async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        if (cancelled) return;
        const scanner = new Html5Qrcode('homies-check-in-camera');
        await scanner.start({ facingMode: 'environment' }, { fps: 8, qrbox: { width: 200, height: 200 } }, (value) => {
          if (cancelled) return;
          const now = Date.now();
          if (lastScan.current.value === value && now - lastScan.current.time < 2500) return;
          lastScan.current = { value, time: now };
          void checkIn(value);
        }, () => {});
        cleanup = async () => {
          await scanner.stop();
          scanner.clear();
        };
        if (cancelled) await cleanup();
      } catch {
        if (cancelled) return;
        setCamera(false);
        setCameraError('Camera unavailable. Use a keyboard scanner or enter the customer email.');
        inputRef.current?.focus();
      }
    })();

    return () => {
      cancelled = true;
      if (cleanup) void cleanup().catch(() => {});
    };
  }, [camera]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void checkIn(input);
  }

  return (
    <DashboardLayout searchPlaceholder="Front desk check-in" searchAriaLabel="Front desk">
      <div className="grid gap-gutter-lg">
        <PanelHeader title="Front-desk check-in" subtitle="Scan a gym QR or look up the customer by their registered email."
          showBackLink={profile?.role === 'admin'} />
        <section className="grid max-w-xl gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <button type="button" className="justify-self-start rounded border border-outline-variant px-gutter-md py-gutter-sm"
            onClick={() => { setCameraError(''); setCamera((active) => !active); }}>
            {camera ? 'Stop camera' : 'Start camera'}
          </button>
          <div id="homies-check-in-camera" className={camera ? 'max-w-sm overflow-hidden' : 'hidden'} />
          {cameraError && <p role="alert" className="text-error">{cameraError}</p>}
          <form onSubmit={submit} className="grid gap-gutter-sm">
            <label htmlFor="check-in-code" className="font-label">QR code or customer email</label>
            <input ref={inputRef} id="check-in-code" value={input} onChange={(event) => setInput(event.target.value)}
              autoComplete="off" autoCapitalize="none" spellCheck={false}
              className="w-full rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary" required />
            <button disabled={working} className="justify-self-start rounded bg-primary px-gutter-md py-gutter-sm font-label text-on-primary disabled:opacity-60">
              {working ? 'Checking…' : 'Check in'}
            </button>
          </form>
          <p role="status" className="break-words">{message}</p>
        </section>
      </div>
    </DashboardLayout>
  );
}
