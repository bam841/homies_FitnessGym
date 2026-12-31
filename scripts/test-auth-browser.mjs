import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { chromium } from 'playwright';

const origin = 'http://127.0.0.1:5179';
const supabaseOrigin = 'https://homies-browser-test.example.com';
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5179', '--strictPort'], {
  env: { ...process.env, VITE_SUPABASE_URL: supabaseOrigin, VITE_SUPABASE_PUBLISHABLE_KEY: 'browser-test-key' },
  stdio: 'inherit',
});

let browser;
let page;
try {
  let ready = false;
  for (let attempt = 0; attempt < 50 && vite.exitCode === null; attempt++) {
    ready = await fetch(origin).then((response) => response.ok, () => false);
    if (ready) break;
    await setTimeout(200);
  }
  assert(ready && vite.exitCode === null, 'Vite did not start');
  browser = await chromium.launch({
    executablePath: process.env.HOMIES_CHROMIUM_PATH || undefined,
  });
  const context = await browser.newContext({ viewport: { width: 393, height: 852 } });
  await context.addInitScript(() => {
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Fixture camera denied', 'NotAllowedError'); };
    }
  });
  page = await context.newPage();
  page.setDefaultTimeout(6000);
  const id = '86f68d43-9e22-4148-b523-709420dec8bd';
  let role = 'customer';
  const user = { id, aud: 'authenticated', email: 'member@example.com', user_metadata: {}, app_metadata: {}, created_at: '2026-01-01' };
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const stubToken = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: id, exp: expiresAt })}.c3R1Yg`;
  let cancelled = false;
  let exchanges = 0;
  await page.route(`${supabaseOrigin}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/auth/v1/authorize') {
      assert.equal(url.searchParams.get('provider'), 'google');
      assert.equal(url.searchParams.get('redirect_to'), origin + '/login');
      assert.equal(url.searchParams.get('code_challenge_method'), 's256');
      assert(url.searchParams.has('code_challenge'));
      const suffix = cancelled ? '?error=access_denied' : '?code=browser-test-code';
      return route.fulfill({ status: 302, headers: { location: origin + '/login' + suffix } });
    }
    if (url.pathname === '/auth/v1/token') {
      assert.equal(url.searchParams.get('grant_type'), 'pkce');
      const body = route.request().postDataJSON();
      assert.equal(body.auth_code, 'browser-test-code');
      assert(body.code_verifier);
      exchanges += 1;
      return route.fulfill({ json: {
        access_token: stubToken, token_type: 'bearer', refresh_token: 'browser-test-refresh',
        expires_in: 3600, expires_at: expiresAt, user,
      } });
    }
    if (url.pathname === '/auth/v1/logout') return route.fulfill({ status: 204 });
    if (url.pathname === '/rest/v1/rpc/get_my_gym_account') {
      return route.fulfill({ json: [{ id, full_name: 'Browser fixture', role }] });
    }
    if (url.pathname === '/rest/v1/rpc/available_gym_plans') {
      return route.fulfill({ json: [
        { id: 1, name: 'Daily Pass (Regular)', code: 'daily-regular', kind: 'daily', price: 250 },
        { id: 2, name: 'Monthly Pass (Regular)', code: 'monthly-regular', kind: 'monthly', price: 1699 },
      ] });
    }
    if (url.pathname === '/rest/v1/rpc/get_my_gym_pass') {
      return route.fulfill({ json: {
        gym_access_until: '2099-01-15', annual_membership_until: role === 'member' ? '2099-04-01' : null,
        qr_token: role === 'member' ? id : null, qr_expires_at: new Date(Date.now() + 3600000).toISOString(),
      } });
    }
    if (url.pathname === '/rest/v1/rpc/request_gym_pass') {
      assert.equal(route.request().postDataJSON().p_plan_id, 2);
      return route.fulfill({ json: { id, plan_name: 'Monthly Pass', price: 1699, approved_at: null } });
    }
    if (url.pathname === '/rest/v1/coaches') {
      return route.fulfill({ json: [{ id, slug: 'diego-navarro', full_name: 'Coach Diego Navarro', specialty: 'Conditioning', is_available: true }] });
    }
    if (url.pathname === '/rest/v1/rpc/available_coach_slots') {
      const input = route.request().postDataJSON();
      assert.equal(input.p_coach, id);
      return route.fulfill({ json: [{ starts_at: `${input.p_day}T10:00:00+08:00` }] });
    }
    if (url.pathname === '/rest/v1/rpc/request_coaching') {
      const input = route.request().postDataJSON();
      assert.equal(input.p_coach, id);
      assert.equal(input.p_package, 'single');
      assert.equal(input.p_starts.length, 1);
      return route.fulfill({ json: {
        id, package: 'single', price: 300, hold_until: new Date(Date.now() + 3600000).toISOString(),
        approved_at: null, rejected_at: null, coach_accepted_at: null,
      } });
    }
    if (url.pathname === '/rest/v1/rpc/check_in_gym_customer') {
      const input = route.request().postDataJSON();
      assert(input.p_token === id || input.p_email === 'member@example.com');
      return route.fulfill({ json: { status: input.p_token ? 'checked_in' : 'reentry', name: 'Browser fixture' } });
    }
    if (['/rest/v1/check_in_logs', '/rest/v1/pass_requests', '/rest/v1/training_requests'].includes(url.pathname)) {
      return route.fulfill({ json: url.searchParams.has('id') ? null : [] });
    }
    return route.abort();
  });

  async function signIn() {
    await page.getByRole('button', { name: 'Continue with Google' }).click();
  }

  async function signOut() {
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.waitForURL('**/login');
  }

  await page.goto(`${origin}/admin/members`);
  await page.waitForURL('**/login');
  await page.goto(`${origin}/dashboard/profit`);
  await page.waitForURL('**/login');

  for (const width of [320, 393, 1024, 1280]) {
    await page.setViewportSize({ width, height: 852 });
    await page.goto(origin);
    await page.getByRole('heading', { level: 1 }).waitFor();
    const header = page.getByRole('banner');
    const register = header.getByRole('link', { name: 'Create Account' });
    await register.waitFor();
    const { x, width: buttonWidth } = await register.boundingBox();
    assert(x >= 0 && x + buttonWidth <= width, `Create Account fits at ${width}px`);
    assert.equal(new URL(page.url()).pathname, '/');
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await page.getByRole('banner').getByRole('link', { name: 'Create Account' }).click();
  await page.waitForURL('**/register');
  await page.getByRole('heading', { name: 'Create account' }).waitFor();
  await signIn();
  await page.waitForURL('**/member/pass');
  await page.goto(`${origin}/register?next=https%3A%2F%2Fexample.com%2Fexternal`);
  await page.waitForURL('**/member/pass');
  await page.goto(origin);
  await page.getByRole('banner').getByRole('link', { name: 'My Account' }).waitFor();
  await page.goto(`${origin}/member/pass`);
  await signOut();

  await page.goto(origin);
  await page.getByRole('link', { name: 'Book a Session' }).first().click();
  await page.getByRole('heading', { name: 'Create account' }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get('next'), '/booking');

  await page.goto(`${origin}/book?source=link`);
  await page.getByRole('heading', { name: 'Create account' }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get('next'), '/book?source=link');

  const bookingTarget = '/booking?trainer=diego-navarro&pt=single';
  await page.goto(origin + bookingTarget);
  await page.getByRole('heading', { name: 'Create account' }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get('next'), bookingTarget);

  cancelled = true;
  await signIn();
  await page.getByRole('alert').filter({ hasText: 'Google sign-in couldn’t finish' }).waitFor();
  assert.equal(exchanges, 1);
  cancelled = false;

  await signIn();
  await page.waitForURL(origin + bookingTarget);
  await page.getByRole('heading', { name: 'Book Your Gym Pass' }).waitFor();
  await page.getByRole('button', { name: /Monthly Pass/ }).click();
  await page.getByRole('button', { name: 'Request pass' }).click();
  await page.getByText('Request submitted. Pay in person at the front desk.').waitFor();
  await page.getByRole('group', { name: 'Available training times' }).getByRole('button').click();
  await page.getByRole('button', { name: 'Request trainer' }).click();
  await page.getByRole('region', { name: 'Training booking reference' }).getByText(/Pending coach/).waitFor();
  await page.goto(`${origin}/admin/finance`);
  await page.waitForURL('**/member/pass');
  await signOut();

  role = 'member';
  await signIn();
  await page.waitForURL('**/member/pass');
  await page.getByRole('heading', { name: 'Your gym pass' }).waitFor();
  await page.getByRole('img', { name: 'Scan at the Homies Gym front desk' }).waitFor();
  await signOut();

  for (const nonAdmin of ['coach', 'staff']) {
    role = nonAdmin;
    await signIn();
    await page.waitForURL('**/account');
    await page.goto(`${origin}/admin`);
    await page.waitForURL('**/account');
    await signOut();
  }

  role = 'admin';
  await signIn();
  await page.waitForURL('**/admin');
  await page.goto(`${origin}/dashboard/inventory`);
  await page.waitForURL('**/admin/inventory');
  await page.getByRole('navigation', { name: 'Dashboard navigation' }).waitFor();
  await page.getByRole('link', { name: 'Check-ins' }).click();
  await page.getByRole('button', { name: 'Start camera' }).click();
  await page.getByRole('alert').filter({ hasText: 'Camera unavailable.' }).waitFor();
  const checkIn = page.getByLabel('QR code or customer email');
  await checkIn.fill(id);
  await checkIn.press('Enter');
  await page.getByText('Browser fixture. Check-in recorded.').waitFor();
  await checkIn.fill('member@example.com');
  await page.getByRole('button', { name: 'Check in' }).click();
  await page.getByText('Already checked in today. Re-entry allowed.', { exact: false }).waitFor();
  await signOut();
  assert.equal(exchanges, 6);
  console.log('Landing, Google booking return, non-member monthly passes, trainer booking, role routing, and mobile check-in passed with stubbed Supabase responses.');
} catch (error) {
  if (page) console.error(await page.locator('main').innerText({ timeout: 1000 }).catch(() => page.url()));
  throw error;
} finally {
  await browser?.close();
  vite.kill();
}
