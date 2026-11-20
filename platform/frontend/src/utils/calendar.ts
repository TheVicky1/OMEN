export interface ScheduleEventOptions {
  title: string;
  date: string; // YYYY-MM-DD format
  startTime: string; // HH:mm (24-hour)
  durationMinutes: number;
  description?: string;
  meetingUrl: string;
}

/**
 * Formats a Date object to compact UTC ISO string suitable for Google Calendar: YYYYMMDDTHHmmssZ
 */
export function formatUtcIsoForCalendar(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getUTCFullYear();
  const month = pad(date.getUTCMonth() + 1);
  const day = pad(date.getUTCDate());
  const hours = pad(date.getUTCHours());
  const minutes = pad(date.getUTCMinutes());
  const seconds = pad(date.getUTCSeconds());
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

/**
 * Generates an RFC-compliant Google Calendar prefilled event creation URL.
 * Takes user's local date and time inputs, converts them via JavaScript Date to UTC,
 * correctly handling Daylight Saving Time (DST) and avoiding off-by-one day bugs.
 */
export function generateGoogleCalendarUrl(options: ScheduleEventOptions): string {
  const { title, date, startTime, durationMinutes, description, meetingUrl } = options;

  const [yearStr, monthStr, dayStr] = date.split('-');
  const [hoursStr, minutesStr] = startTime.split(':');

  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1; // 0-indexed in JS Date
  const day = parseInt(dayStr, 10);
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);

  const startDateTime = new Date(year, month, day, hours, minutes, 0);
  const endDateTime = new Date(startDateTime.getTime() + durationMinutes * 60 * 1000);

  const startIso = formatUtcIsoForCalendar(startDateTime);
  const endIso = formatUtcIsoForCalendar(endDateTime);

  const details = description
    ? `${description}\n\nJoin OMEN Meeting:\n${meetingUrl}`
    : `Join OMEN Meeting:\n${meetingUrl}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title.trim() || 'OMEN Video Meeting',
    dates: `${startIso}/${endIso}`,
    details,
    location: meetingUrl,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates formatted plain text meeting invitation for quick clipboard copying.
 */
export function generateMeetingInviteText(options: ScheduleEventOptions): string {
  const { title, date, startTime, durationMinutes, meetingUrl } = options;
  const eventTitle = title.trim() || 'OMEN Video Meeting';
  
  return [
    `You're invited to join: ${eventTitle}`,
    `Date: ${date}`,
    `Time: ${startTime} (${durationMinutes} min)`,
    `Join Meeting: ${meetingUrl}`,
    '',
    'Powered by OMEN — Real-time Video Platform',
  ].join('\n');
}
