// Playwright-only fixtures. Never imported by the application bundle.
export function portalPreview(path, body = {}) {
  const now = new Date();
  const date = offset => new Date(now.getTime() + offset * 86400000).toISOString().slice(0, 10);
  const stamp = offset => new Date(now.getTime() + offset * 86400000).toISOString();
  const names = ['Marco Santos', 'Camille Reyes', 'Andrea Cruz', 'Paolo Mendoza', 'Nico Ramos', 'Isabel Garcia'];
  const people = names.map((full_name, i) => ({ full_name, email: `member${i + 1}@example.test` }));
  const directoryNames = ['Marco Santos', 'Bianca Reyes', 'Paolo Mendoza', 'Clarisse Tan', 'Rafael Villanueva', 'Andrea Lim', 'Gabriel Cruz', 'Sofia Bautista'];
  const directoryPeople = directoryNames.map((full_name, i) => ({ full_name, email: `roster${i + 1}@example.test` }));
  const coaches = ['Diego Navarro', 'Elena Cruz', 'Marcus Vance'].map((name, i) => ({ id: `preview-coach-${i}`, slug: ['diego-navarro','elena-cruz','marcus-vance'][i], full_name: `Coach ${name}`, specialty: ['Conditioning','Strength & Mobility','Functional Training'][i], is_available: true }));
  const sessions = Array.from({ length: 12 }, (_, i) => ({ id: `preview-session-${i}`, booking_date: date(i - 3), start_time: '08:00:00', end_time: '10:00:00', status: i === 0 ? 'missed' : i < 3 ? 'completed' : 'confirmed' }));
  const requests = people.slice(0, 4).map((users, i) => ({ id: `preview-training-${i}`, package: i % 2 ? 'single' : 'promo12', price: i % 2 ? 300 : 2000, hold_until: stamp(1), coach_accepted_at: i === 1 ? null : stamp(-2), approved_at: i === 1 ? null : stamp(-1), rejected_at: null, users, coaches: coaches[i % 3], trainer_bookings: (i % 2 ? [sessions[5]] : sessions).map(slot => ({ ...slot, id: `${slot.id}-${i}`, start_time: `${String(6+i*2).padStart(2,'0')}:00:00`, end_time: `${String(8+i*2).padStart(2,'0')}:00:00` })) }));
  const entries = [ ['membership','Monthly gym passes',18689], ['annual_club','Annual club perks',4700], ['personal_training','Personal training packages',8600], ['merch_sale','Counter sales',4250], ['maintenance','Equipment servicing',1800], ['supplies','Water and supplies',950] ].map(([category,description,amount], i) => ({ id: `preview-entry-${i}`, transaction_date: date(-i), type: i < 4 ? 'inflow' : 'outflow', category, description, amount }));
  const routes = {
    coaches,
    equipment_items: ['Power Racks (Zone A)','Assault Air Bikes','Cable Crossover #3','Concept2 Rowers','Leg Press & Hack Squat','Turf & Sled Track'].map((name,i)=>({id:`preview-equipment-${i}`,name,zone:['Strength','Cardio','Strength','Cardio','Strength','Conditioning'][i],status:i===2?'maintenance':'operational',notice:i===2?'Pulley cable replacement scheduled.':null})),
    'rpc/get_my_gym_pass': { gym_access_until: date(24), annual_membership_until: date(90), access_expires_at: stamp(24), perks_expire_at: stamp(90), qr_token:'86f68d43-9e22-4148-b523-709420dec8bd',qr_expires_at:stamp(1) },
    'rpc/my_attendance_summary': { total_visits:48,streak:12,week_days:Array.from({length:5},(_,i)=>date(-i)) },

    training_requests: requests,
    trainer_bookings: sessions.map((s, i) => ({ ...s, customer: people[i % people.length], training_requests: requests[0] })),
    members: directoryPeople.map((users, i) => ({ user_id: `preview-member-${i}`, display_id: `MF-${1042 + i * 7}`, registered_at: date(-100-i), users })),
    memberships: directoryPeople.flatMap((_, i) => ['annual','monthly'].map(kind => ({ member_id: `preview-member-${i}`, start_date: date(-30), end_date: date(i === 2 || i === 5 ? 2 : 20+i), starts_at: stamp(-30), expires_at: stamp(i === 2 || i === 5 ? 2 : 20+i), membership_plans: { kind, name: i === 1 || i === 6 ? 'Strength & Conditioning' : i === 3 ? 'Yoga & Mobility' : i === 5 ? 'Weekend Pass' : 'All-Access Pro', price: i === 1 || i === 6 ? 2500 : i === 3 ? 2200 : i === 5 ? 1800 : 3200 } }))),
    check_in_logs: directoryPeople.map((customer, i) => ({ id: i + 1, member_id: `preview-member-${i}`, display_id: `MF-${1042 + i * 7}`, plan_name: i % 3 === 0 ? 'All-Access Pro' : 'Strength & Conditioning', membership_status: i === 2 || i === 5 ? 'expiring' : 'active', checked_in_at: stamp(-i), checked_out_at: null, access_type: 'gym', customer })),
    pass_requests: people.map((users, i) => ({ id: `preview-pass-${i}`, users, plan_name: ['Monthly Pass (Regular)','Daily Pass (Student)','Annual Perks (Regular)'][i%3], price: [1699,200,1000][i%3], created_at: stamp(-i), approved_at: i > 1 ? stamp(-i) : null, declined_at: null, hold_until: stamp(1) })),
    inventory_items: ['Whey Protein Sachet','Bottled Water 500 ml','Electrolyte Drink','Gym Towel','Protein Bar'].map((name,i) => ({ id: `preview-item-${i}`, sku: `HFG-00${i+1}`, name, category: ['supplement','supply','supply','merch','supplement'][i], unit_cost: [75,12,30,95,45][i], stock_qty: [18,3,24,2,12][i], selling_price: [120,25,60,150,80][i], reorder_level: 5 })),
    'rpc/owner_overview': { visits_today: 48, pending_passes: 6, low_stock: 2, maintenance: 1, coaching_pending: 3, cash_balance: 33489 },
    'rpc/owner_cash_report': { from: date(-30), until: date(1), inflow: 36239, outflow: 2750, balance: 33489, entries },
    'rpc/coach_client_names': requests.map(r => ({ request_id:r.id, client_name:r.users.full_name })),
    'rpc/my_coach_blocked_days': [ { day: date(3) }, { day: date(7) } ],
    'rpc/coach_open_days': Array.from({ length: new Date(Number(body.p_month?.slice(0,4)), Number(body.p_month?.slice(5,7)),0).getDate() || 31 }, (_,i) => ({ day: `${body.p_month?.slice(0,8)}${String(i+1).padStart(2,'0')}`, open_slots: i%7===0?0:8-i%4 })),
    'rpc/available_coach_slots': [6,10,14,18].map(h => ({ starts_at: `${body.p_day}T${String(h).padStart(2,'0')}:00:00+08:00` })),
  };
  return routes[path.replace('/rest/v1/','')];
}
