// src/lib/date-utils.ts

/**
 * Minimum Date: Aaj ki date (YYYY-MM-DD)
 */
export function getMinBookingDate(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

/**
 * Maximum Date: Aaj se 30 din aage ki date (YYYY-MM-DD)
 */
export function getMaxBookingDate(): string {
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);
  return maxDate.toISOString().split('T')[0];
}

/**
 * Check karna ki target date range me hai ya nahi (Today <= date <= Today+30)
 */
export function isValidSlotDate(dateString: string): boolean {
  const slotDate = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time to start of today

  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 30);
  maxDate.setHours(23, 59, 59, 999);

  return slotDate >= today && slotDate <= maxDate;
}