const key = 'homies-booking-return';

export function rememberBooking(path: string) {
  try {
    sessionStorage.setItem(key, path);
  } catch {
    // The account screen is the fallback when browser storage is disabled.
  }
}

export function readBookingReturn() {
  try {
    const path = sessionStorage.getItem(key);
    return path && /^\/(book|booking)(\?|$)/.test(path) ? path : null;
  } catch {
    return null;
  }
}

export function clearBookingReturn() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // A browser that disabled storage has no saved route.
  }
}
