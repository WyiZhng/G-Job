/** Derive the current age from a YYYY-MM or YYYY-MM-DD profile date. */
export function calculateAge(birthDate: string, today = new Date()): string {
  const match = birthDate.trim().match(/^(\d{4})\D+(\d{1,2})(?:\D+(\d{1,2}))?/);
  if (!match) return '';

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3] || 1);
  if (!Number.isInteger(year) || month < 1 || month > 12 || day < 1 || day > 31) return '';

  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  if (currentMonth < month || (currentMonth === month && today.getDate() < day)) age--;
  return age >= 0 ? String(age) : '';
}
