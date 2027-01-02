export const ADMIN_PASS_PLANS = [
  { id: 1, name: 'Daily Pass', kind: 'daily', price: 350, duration: '1 Day', tag: 'Daily', description: 'Full strength floor, cardio zone, and locker access for 1 calendar day.', note: 'Single-day walk-in or drop-in' },
  { id: 2, name: 'Monthly Pass', kind: 'monthly', price: 3200, duration: '30 Days', tag: 'Monthly · Best Value', description: '30 days All-Access Pro, group classes, and 1 complimentary coach session.', note: 'Most popular among club members' },
  { id: 3, name: 'Annual Pass', kind: 'annual', price: 32000, duration: '365 Days', tag: 'Annual', description: '365 days unlimited All-Access Pro, locker priority, and 2 months free.', note: 'Save ₱6,400 vs. 12 monthly passes' },
] as const;
export interface AdminPassRequest { id:string; name:string; email:string; pass:string; price:number; status:'Pending'|'Approved'|'Declined' }
export const ADMIN_PASS_REQUESTS: readonly AdminPassRequest[] = [
 {id:'BK-2401',name:'Bianca Reyes',email:'bianca@example.com',pass:'Monthly Pass',price:3200,status:'Pending'},
 {id:'BK-2400',name:'Rafael Villanueva',email:'rafael@example.com',pass:'Annual Pass',price:32000,status:'Approved'},
 {id:'BK-2399',name:'Marco Santos',email:'marco@example.com',pass:'Daily Pass',price:350,status:'Approved'},
];
export const ADMIN_COACHES = [
 {id:'marcus',name:'Marcus Vance',specialty:'Strength & Powerlifting',available:true},
 {id:'elena',name:'Elena Cruz',specialty:'HIIT & Conditioning',available:true},
 {id:'devon',name:'Devon Reyes',specialty:'Mobility & Recovery',available:true},
] as const;
export const ADMIN_TRAINING_REQUESTS = [
 {id:'TR-128',member:'Sofia Bautista',coach:'Marcus Vance',package:'Single Session (₱1,200)',when:'Jan 1 · 12:00 PM',status:'Awaiting Coach'},
 {id:'TR-127',member:'Gabriel Cruz',coach:'Elena Cruz',package:'12-Session Package (₱12,000)',when:'Jan 2 · 09:00 AM',status:'Awaiting Payment'},
] as const;
