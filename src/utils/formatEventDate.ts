const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Turns an ISO date string (or Date) into e.g. 'Fri 27 Nov · 9:00 PM'
export function formatEventDate(value?: string | Date): string {
  if (!value) return 'Date TBC';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return 'Date TBC'; // e.g. old saved events without a real date

  const hours = d.getHours() % 12 || 12;
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = d.getHours() < 12 ? 'AM' : 'PM';
  const day = String(d.getDate()).padStart(2, '0');
  return `${DAYS[d.getDay()]} ${day} ${MONTHS[d.getMonth()]} · ${hours}:${mins} ${ampm}`;
}

// Default time for a new event: the next full hour
export function nextFullHour(): Date {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return d;
}
