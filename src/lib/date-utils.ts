export const START_MINUTES = 9 * 60; // 09:00 AM
export const END_MINUTES = 18 * 60; // 06:00 PM

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}`;
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function formatDate(date: string): string {
  const parsedDate = new Date(`${date}T00:00:00`);

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getTodayDate(): string {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function isPastDate(date: string): boolean {
  return date < getTodayDate();
}

export function generateTimeSlots(
  startTime = "09:00",
  endTime = "18:00",
  duration = 30
): string[] {
  const slots: string[] = [];

  let current = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  while (current < end) {
    slots.push(minutesToTime(current));
    current += duration;
  }

  return slots;
}

export function getEndTime(
  startTime: string,
  duration: number
): string {
  const startMinutes = timeToMinutes(startTime);

  return minutesToTime(startMinutes + duration);
}

export function isTimeInRange(
  time: string,
  startTime: string,
  endTime: string
): boolean {
  const current = timeToMinutes(time);
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  return current >= start && current < end;
}