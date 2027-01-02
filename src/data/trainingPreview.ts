import { PERSONAL_TRAINERS } from './mockData';

const bookingCoachIds = ['elena-cruz', 'marcus-reyes', 'diego-navarro'];

export const PRESET_BOOKING_COACHES = bookingCoachIds.flatMap((id) => {
  const trainer = PERSONAL_TRAINERS.find((item) => item.id === id);
  return trainer ? [{
    id: trainer.id,
    slug: trainer.id,
    full_name: trainer.name,
    specialty: trainer.role,
    is_available: trainer.available,
  }] : [];
});

// Sample times for the frontend booking preview. These are not live coach availability.
export function previewCoachOpenDays(month: string, coachId: string): Record<string, number> {
  const [year, number] = month.split('-').map(Number);
  if (!year || !number || !PRESET_BOOKING_COACHES.some((coach) => coach.id === coachId)) return {};
  const lastDay = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return Object.fromEntries(Array.from({ length: lastDay }, (_, index) => {
    const day = index + 1;
    const date = `${month}-${String(day).padStart(2, '0')}`;
    return [date, new Date(Date.UTC(year, number - 1, day)).getUTCDay() === 0 ? 0 : 4];
  }));
}

export function previewCoachSlots(day: string, coachId: string): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !PRESET_BOOKING_COACHES.some((coach) => coach.id === coachId)) return [];
  if (new Date(`${day}T00:00:00Z`).getUTCDay() === 0) return [];
  return ['07:00', '09:00', '13:00', '15:00'].map((time) =>
    new Date(`${day}T${time}:00+08:00`).toISOString());
}
