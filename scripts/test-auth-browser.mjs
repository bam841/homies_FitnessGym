import assert from 'node:assert/strict';
import { portalPreview } from './fixtures/portal-preview.mjs';
import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { unzipSync, strFromU8 } from 'fflate';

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
  let approved = false;
  let fixtureStock = 1;
  let fixtureNotice = false;
  const fixtureVisit = { id: 1, checked_in_at: new Date().toISOString(), customer: { full_name: 'Browser fixture' } };
  const fixturePass = { id, plan_name: 'Monthly Pass', price: 1699, approved_at: null, users: { full_name: 'Browser fixture', email: user.email } };
  let exchanges = 0;
  let preview = false;
  await page.route(`${supabaseOrigin}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (preview) {
      const value = portalPreview(url.pathname, route.request().postDataJSON() ?? {});
      if (value !== undefined) return route.fulfill({ json: url.pathname.endsWith('/equipment_items') && url.searchParams.get('status') === 'eq.maintenance' ? value.filter(item=>item.status==='maintenance') : value });
    }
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
        { id:3,name:'Annual Club',code:'yearly',kind:'annual',price:1000 },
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
    if (url.pathname === '/rest/v1/coaching_rates') {
      return route.fulfill({ json: [{ package: 'single', price: 300 }, { package: 'promo12', price: 2000 }] });
    }
    if (url.pathname === '/rest/v1/coaches') {
      return route.fulfill({ json: [{ id, slug: 'diego-navarro', full_name: 'Coach Diego Navarro', specialty: 'Conditioning', is_available: true }] });
    }
    if (url.pathname === '/rest/v1/rpc/coach_open_days') {
      const month = route.request().postDataJSON().p_month;
      return route.fulfill({json:Array.from({length:new Date(Date.parse(month+'T12:00:00Z')+32*86400000).getUTCDate()+28},(_,i)=>({day:month.slice(0,8)+String(i+1).padStart(2,'0'),open_slots:i===0?0:i%7===5?0:8}))});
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
    if (url.pathname === '/rest/v1/rpc/scan_gym_visit') {
      const input = route.request().postDataJSON();
      assert.equal(input.p_token, id);
      assert.equal(role, 'admin');
      return route.fulfill({ json: { status: input.p_checkout ? 'checked_out' : 'checked_in', name: 'Browser fixture' } });
    }
    if (url.pathname === '/rest/v1/rpc/my_attendance_summary') {
      const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      return route.fulfill({ json: { total_visits: 1, streak: 1, week_days: [isoDay] } });
    }
    if (url.pathname === '/rest/v1/equipment_items') {
      return route.fulfill({ json: role === 'admin' || fixtureNotice ? [{
        id, name: 'Fixture rack', zone: 'Strength', status: fixtureNotice ? 'maintenance' : 'operational',
        notice: fixtureNotice ? 'Inspect fixture bearings' : null,
      }] : [] });
    }
    if (url.pathname === '/rest/v1/inventory_items') {
      return route.fulfill({ json: [{ id, sku: 'FIXTURE', name: 'Synthetic whey', category: 'supplement', stock_qty: fixtureStock, selling_price: 250, reorder_level: 0 }] });
    }
    if (url.pathname === '/rest/v1/rpc/record_inventory_movement') {
      const movement = route.request().postDataJSON();
      assert.equal(role, 'admin');
      assert.equal(movement.p_item, id);
      assert.equal(movement.p_quantity, 1);
      if (movement.p_kind === 'sale') assert.equal(movement.p_expected_unit_price, 250);
      fixtureStock += movement.p_kind === 'sale' ? -1 : 1;
      return route.fulfill({ json: { id: movement.p_id } });
    }
    if (url.pathname === '/rest/v1/rpc/save_equipment') {
      const update = route.request().postDataJSON();
      assert.equal(role, 'admin');
      assert.equal(update.p_id, id);
      fixtureNotice = Boolean(update.p_notice);
      return route.fulfill({ json: id });
    }
    if (url.pathname === '/rest/v1/rpc/owner_overview') {
      return route.fulfill({ json: { visits_today: 1, pending_passes: 1, low_stock: 0, maintenance: 0, coaching_pending: 1, cash_balance: 200 } });
    }
    if (url.pathname === '/rest/v1/rpc/owner_cash_report') {
      assert.equal(role, 'admin');
      return route.fulfill({ json: { from: '2027-01-01', until: '2027-02-01', inflow: 250, outflow: 50, balance: 200,
        entries: [{ id, transaction_date: '2027-01-01', type: 'inflow', category: 'day_pass', description: 'Synthetic sale', amount: 250 },
          { id: 'expense', transaction_date: '2027-01-01', type: 'outflow', category: 'maintenance', description: 'Synthetic expense', amount: 50 }] } });
    }
    if (url.pathname === '/rest/v1/check_in_logs') {
      if (role === 'admin' || role === 'staff') {
        assert(url.searchParams.get('or')?.includes('check_in_date.eq.'));
        assert.equal(url.searchParams.get('select').includes('full_name'), role === 'admin');
      }
      return route.fulfill({ json: [fixtureVisit] });
    }
    if (url.pathname === '/rest/v1/pass_requests') {
      return route.fulfill({ json: [{ ...fixturePass, approved_at: approved ? fixtureVisit.checked_in_at : null }] });
    }
    if (url.pathname === '/rest/v1/rpc/approve_gym_pass') {
      assert.equal(role, 'admin');
      assert.equal(route.request().postDataJSON().p_request_id, id);
      approved = true;
      return route.fulfill({ json: { id, status: 'active' } });
    }
    if (url.pathname === '/rest/v1/rpc/set_coach_day_available') {
      assert.equal(role, 'coach');
      assert.equal(route.request().postDataJSON().p_available, false);
      return route.fulfill({ status: 204 });
    }
    if (url.pathname === '/rest/v1/rpc/my_coach_blocked_days') {
      assert.equal(role, 'coach');
      return route.fulfill({ json: [] });
    }
    if (url.pathname === '/rest/v1/rpc/coach_client_names') {
      assert.equal(role, 'coach');
      return route.fulfill({ json: [] });
    }
    if (url.pathname === '/rest/v1/training_requests') {
      return route.fulfill({ json: url.searchParams.has('id') ? null : role==='customer'||role==='member'?[]:[{
        id:'training-fixture',package:'promo12',price:2000,hold_until:new Date(Date.now()+3600000).toISOString(),
        coach_accepted_at:role==='admin'?new Date().toISOString():null,approved_at:null,rejected_at:null,
        coaches:{full_name:'Coach Diego Navarro'},users:{full_name:'Camille Navarro',email:'camille@example.test'},
        trainer_bookings:[{id:'slot-fixture',booking_date:'2027-02-01',start_time:'08:00:00',end_time:'10:00:00',status:'pending'}],
      }] });
    }
    if (url.pathname === '/rest/v1/trainer_bookings') return route.fulfill({json:[]});
    if (url.pathname === '/rest/v1/members') return route.fulfill({json:[{user_id:id,registered_at:'2027-01-01',users:{full_name:'Marco Santos',email:'marco@example.test'}}]});
    if (url.pathname === '/rest/v1/memberships') return route.fulfill({json:[{member_id:id,start_date:'2027-01-01',end_date:'2099-01-01',starts_at:null,expires_at:null,membership_plans:{kind:'annual'}}]});
    return route.abort();
  });

  const capturedScreens = new Set();
  async function captureMapped() {
    if (!process.env.HOMIES_UI_STAGE) return;
    const inventory = JSON.parse(await readFile('ui-verification/screens.json', 'utf8'));
    const screen = inventory.find((screen) => screen.route === new URL(page.url()).pathname || screen.route === '/book' && new URL(page.url()).pathname === '/booking');
    if (!screen || screen.route === '/') return;
    if (capturedScreens.has(screen.label)) return;
    capturedScreens.add(screen.label);
    if (process.env.HOMIES_UI_SCREENS && !process.env.HOMIES_UI_SCREENS.split(',').includes(screen.label)) return;
    preview = true;
    await page.reload();
    await page.getByRole('heading', { level: 1 }).waitFor();
    const roleName = screen.label.startsWith('ADMIN') ? 'admin' : screen.label.startsWith('TRAINER') ? 'trainer' : 'user';
    await page.setViewportSize({width:1280,height:Number(screen.height)});
    await page.waitForTimeout(400);
    await page.evaluate(()=>window.scrollTo(0,0));
    const screenshotPath=`ui-verification/${roleName}/${screen.label}/${process.env.HOMIES_UI_STAGE}.png`;
    const exists = capturedScreens.has(screenshotPath);
    capturedScreens.add(screenshotPath);
    await page.screenshot({path:exists&&process.env.HOMIES_UI_STAGE==='after'?screenshotPath.replace('after.png','interactive.png'):screenshotPath,animations:'disabled',fullPage:true});
    if (process.env.HOMIES_UI_STAGE === 'after') {
      for (const width of [390,768,1024,1440,1920]) {
        await page.setViewportSize({width,height:900});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth), `${screen.label} overflow at ${width}`);
        await page.screenshot({path:`ui-verification/${roleName}/${screen.label}/after-${width}.png`,fullPage:true,animations:'disabled'});
      }
    }
    preview = false;
    await page.reload();
    await page.getByRole('heading', { level: 1 }).waitFor();
  }

  async function assertResponsive(screen) {
    await captureMapped();
    for (const width of [390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 852 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${screen} fits at ${width}px`);
      if (process.env.HOMIES_VISUAL_DIR && width !== 320) {
        await page.screenshot({ path: `${process.env.HOMIES_VISUAL_DIR}/${screen.toLowerCase().replace(/[^a-z]+/g, '-')}-${width}.png`, fullPage: true, animations: 'disabled' });
      }
    }
    await page.setViewportSize({ width: 393, height: 852 });
  }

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

  await assertResponsive('Registration');

  cancelled = true;
  await signIn();
  await page.getByRole('alert').filter({ hasText: 'Google sign-in couldn’t finish' }).waitFor();
  assert.equal(exchanges, 1);
  cancelled = false;

  await signIn();
  await page.waitForURL(origin + bookingTarget);
  await page.getByRole('heading', { name: 'Book Your Gym Pass' }).waitFor();
  await captureMapped();
  await page.getByRole('button', { name: /Monthly Pass/ }).click();
  await page.getByRole('button', { name: 'Request pass' }).click();
  await page.getByText('Request submitted. Pay in person at the front desk.').waitFor();
  await assertResponsive('Customer booking');
  const selectedDate = await page.getByLabel('Date (Manila time)').inputValue();
  await page.getByRole('button', { name: 'Next month' }).click();
  const nextMonth = page.getByRole('group', { name: /^[A-Za-z]+ \d{4}$/ });
  const blocked = nextMonth.getByRole('button', { name: /no open sessions/ }).first();
  await blocked.waitFor();
  assert(await blocked.isDisabled());
  await nextMonth.getByRole('button').nth(1).click();
  assert.notEqual(await page.getByLabel('Date (Manila time)').inputValue(), selectedDate);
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
  await page.getByText('1 / 7 days logged').waitFor();
  await assertResponsive('Member portal');
  const mascot = page.getByRole('button', { name: 'Celebrate your gym streak' });
  await mascot.focus();
  await page.keyboard.press('Enter');
  await page.locator('.streak-mascot.is-celebrating').waitFor();
  if (process.env.HOMIES_UI_STAGE === 'after') {
    await page.setViewportSize({ width: 1280, height: 1503 });
    await page.screenshot({ path: 'ui-verification/user/USER_02_Member_Dashboard/mascot-celebrating.png', fullPage: true, animations: 'disabled' });
  }
  await signOut();

  for (const nonAdmin of ['coach', 'customer']) {
    role = nonAdmin;
    await signIn();
    await page.waitForURL(nonAdmin === 'coach' ? '**/account' : '**/member/pass');
    if (role === 'coach') {
      await page.getByRole('heading', { name: 'Availability Calendar' }).waitFor();
      await assertResponsive('Coach portal');
      await page.getByRole('button', { name: 'Block date' }).click();
      await page.getByText('marked unavailable.', { exact: false }).waitFor();
    }
    await page.goto(`${origin}/admin/trainers`);
    await page.waitForURL(nonAdmin === 'coach' ? '**/account' : '**/member/pass');
    await signOut();
  }

  role = 'admin';
  await signIn();
  await page.waitForURL('**/admin');
  if (process.env.HOMIES_UI_STAGE) {
    for (const route of ['/admin','/admin/inventory','/admin/finance','/admin/equipment','/admin/members','/admin/bookings','/admin/trainers','/admin/check-ins','/admin/settings']) {
      await page.goto(origin+route);
      await page.getByRole('heading', {level:1}).waitFor();
      await captureMapped();
    }
  }
  await page.goto(`${origin}/dashboard/inventory`);
  await page.waitForURL('**/admin/inventory');
  await page.getByRole('navigation', { name: 'Dashboard navigation' }).waitFor();
  await page.getByRole('button', { name: 'Sell', exact: true }).click();
  await page.getByRole('button', { name: 'Record cash received' }).click();
  await page.getByRole('table').getByText('Low Stock', { exact: true }).waitFor();
  await assertResponsive('Inventory ledger');
  await page.getByRole('button', { name: 'Restock', exact: true }).click();
  await page.getByRole('button', { name: 'Save restock' }).click();
  await page.getByText('Stock replenished.').waitFor();
  await page.getByRole('link', { name: 'Equipment', exact: true }).click();
  await page.getByRole('button', { name: 'Edit status' }).click();
  await page.getByLabel('Maintenance notice', { exact: false }).fill('Inspect fixture bearings');
  await page.getByRole('button', { name: 'Save status' }).click();
  await page.getByText('Inspect fixture bearings').waitFor();
  await assertResponsive('Equipment maintenance');
  await page.getByRole('link', { name: 'Trainers', exact: true }).click();
  await page.getByRole('heading', { name: 'Trainers & Session Schedule' }).waitFor();
  await page.getByLabel('Date (Manila time)').fill('2027-02-02');
  const adminCalendar = page.getByRole('group', {name:/February 2027/});
  await adminCalendar.getByRole('button', {name:/Tuesday, February 2,/}).click();
  await page.locator('time').first().waitFor();
  await assertResponsive('Admin schedule');
  await page.getByRole('link', { name: 'Booking', exact: true }).click();
  await page.getByRole('region', { name: 'Pending Pass Requests', exact: true }).getByRole('button', { name: 'Review payment' }).click();
  await assertResponsive('Owner payment review');
  await page.getByRole('button', { name: 'Confirm payment' }).click();
  await page.getByRole('region', { name: 'Recent Pass Decisions', exact: true }).getByText('Monthly Pass').waitFor();
  await page.getByRole('link', { name: 'Profit & Revenue' }).click();
  await page.getByText('Synthetic sale').waitFor();
  await assertResponsive('Cash report');
  const [xlsx] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export Excel' }).click()]);
  const workbook = unzipSync(await readFile(await xlsx.path()));
  assert.match(strFromU8(workbook['xl/worksheets/report.xml']), /Synthetic sale/);
  assert.match(strFromU8(workbook['xl/worksheets/report.xml']), /<v>200<\/v>/);
  const [pdf] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export PDF' }).click()]);
  const pdfBytes = await readFile(await pdf.path());
  assert.equal(pdfBytes.subarray(0, 4).toString(), '%PDF');
  assert(pdfBytes.toString('latin1').includes('200.00'));
  await page.getByRole('link', { name: 'Check-ins' }).click();
  await page.getByRole('table').getByText('Browser fixture').waitFor();
  await assertResponsive('Check-in');
  await page.getByRole('button', { name: 'Start camera' }).click();
  await page.getByRole('alert').filter({ hasText: 'Camera unavailable.' }).waitFor();
  const checkIn = page.getByLabel('QR scanner input');
  await checkIn.fill(id);
  await checkIn.press('Enter');
  await page.getByText('Browser fixture. Check-in recorded.').waitFor();
  await page.getByRole('button', { name: 'Checkout', exact: true }).click();
  await checkIn.fill(id);
  await page.getByRole('button', { name: 'Submit scan' }).click();
  await page.getByText('Browser fixture. Checkout recorded.').waitFor();
  await signOut();
  assert.equal(exchanges, 6);
  console.log('Landing, Google booking return, monthly pass requests and approval, trainer scheduling, member attendance, role routing, and mobile check-in passed with stubbed Supabase responses.');
} catch (error) {
  if (page) console.error(await page.locator('main').innerText({ timeout: 1000 }).catch(() => page.url()));
  throw error;
} finally {
  await browser?.close();
  vite.kill();
}
