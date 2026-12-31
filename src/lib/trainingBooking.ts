export const manilaDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit',
});

export const manilaTime = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit',
});

export const manilaDateTime = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila', dateStyle: 'medium', timeStyle: 'short',
});

export interface TrainingRequest {
  id: string;
  package: 'single' | 'promo12';
  price: number;
  hold_until: string;
  coach_accepted_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
}

export function trainingStatus(request: TrainingRequest, now: number) {
  if (request.approved_at) return 'Confirmed';
  if (request.rejected_at) return 'Declined';
  if (Date.parse(request.hold_until) <= now) return 'Expired';
  return request.coach_accepted_at ? 'Pending payment' : 'Pending coach';
}

export function trainingPackageName(value: TrainingRequest['package']) {
  return value === 'promo12' ? '12 PT sessions' : 'Single PT session';
}
