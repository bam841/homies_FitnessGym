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
  await page.goto(`${origin}/register`);
  await page.waitForURL('**/login');

  cancelled = true;
  await signIn();
  await page.getByRole('alert').filter({ hasText: 'Google sign-in couldn’t finish' }).waitFor();
  assert.equal(exchanges, 0);
  cancelled = false;

  await page.goto(`${origin}/booking?trainer=diego-navarro&pt=single`);
  await page.waitForURL('**/login');
  await signIn();
  await page.waitForURL('**/booking?trainer=diego-navarro&pt=single');
  await page.getByRole('heading', { name: 'Book Your Gym Pass & Trainer' }).waitFor();
  await page.goto(`${origin}/admin/finance`);
  await page.waitForURL('**/member/pass');
  await signOut();

  role = 'member';
  await signIn();
  await page.waitForURL('**/member/pass');
  await page.getByRole('heading', { name: 'Your account' }).waitFor();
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
  await signOut();
  assert.equal(exchanges, 5);
  console.log('Mobile Google OAuth, return routing, and role checks passed with stubbed Supabase responses.');
} catch (error) {
  if (page) console.error(await page.locator('main').innerText({ timeout: 1000 }).catch(() => page.url()));
  throw error;
} finally {
  await browser?.close();
  vite.kill();
}
