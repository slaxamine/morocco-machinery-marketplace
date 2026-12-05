function calendarTime(date: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NaN;
  const timestamp = Date.parse(date);
  // Date.parse can roll an impossible date forward into the next month.
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date
    ? timestamp
    : NaN;
}

export function validateRental(details: Record<string, string>): string | null {
  const start = details["start"];
  const end = details["end"];
  if (!start || !end) return "Précisez les dates de location.";
  if (!Number.isFinite(calendarTime(start)) || !Number.isFinite(calendarTime(end))) {
    return "Indiquez des dates de location valides.";
  }
  if (end < start) return "La date de fin doit être postérieure ou égale à la date de début.";
  return null;
}

export function rentalDuration(start: string, end: string): string {
  const days = (calendarTime(end) - calendarTime(start)) / 86_400_000 + 1;
  return days > 0 ? `${days} jour(s)` : "";
}
