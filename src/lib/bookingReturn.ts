const key = 'homies-booking-return';

export function bookingReturnPath(path: string | null) {
  return path && /^\/(book|booking)(\?|$)/.test(path) ? path : null;
}

export function rememberBooking(path: string) {
  try {
    sessionStorage.setItem(key, path);
  } catch {
    // The account screen is the fallback when browser storage is disabled.
  }
}

export function readBookingReturn() {
  try {
    return bookingReturnPath(sessionStorage.getItem(key));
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
