export interface ScheduleEventOptions {
  title: string;
  date: string; // YYYY-MM-DD format
  startTime: string; // HH:mm (24-hour)
  durationMinutes: number;
  description?: string;
  meetingUrl: string;
}

/**
 * Validates scheduling inputs rigorously against actual calendar bounds,
 * time boundaries, duration limits, and URL syntax.
 * Throws an explicit Error with descriptive messages for invalid inputs.
 */
export function validateScheduleEventOptions(options: ScheduleEventOptions): {
  startDateTime: Date;
  endDateTime: Date;
} {
  const { date, startTime, durationMinutes, meetingUrl } = options;

  // 1. Strict Date Format Check: YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Invalid date format: "${date}". Expected format is YYYY-MM-DD.`);
  }

  const [yearStr, monthStr, dayStr] = date.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  if (year < 1900 || year > 2100) {
    throw new Error(`Invalid year: ${year}. Must be between 1900 and 2100.`);
  }

  if (month < 1 || month > 12) {
    throw new Error(`Invalid month: ${month}. Must be between 01 and 12.`);
  }

  if (day < 1 || day > 31) {
    throw new Error(`Invalid day: ${day}. Must be between 01 and 31.`);
  }

  // 2. Strict Calendar Date Existence (Prevents JS rollover, e.g. Feb 31 -> Mar 3)
  const calendarVerificationDate = new Date(year, month - 1, day);
  if (
    calendarVerificationDate.getFullYear() !== year ||
    calendarVerificationDate.getMonth() !== month - 1 ||
    calendarVerificationDate.getDate() !== day
  ) {
    throw new Error(`Invalid calendar date: "${date}" does not exist in the calendar.`);
  }

  // 3. Strict Time Format Check: HH:mm (24-hour)
  if (!/^\d{2}:\d{2}$/.test(startTime)) {
    throw new Error(`Invalid time format: "${startTime}". Expected format is HH:mm (24-hour).`);
  }

  const [hoursStr, minutesStr] = startTime.split(':');
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);

  if (hours < 0 || hours > 23) {
    throw new Error(`Invalid time: hours (${hours}) must be between 00 and 23.`);
  }

  if (minutes < 0 || minutes > 59) {
    throw new Error(`Invalid time: minutes (${minutes}) must be between 00 and 59.`);
  }

  // 4. Strict Duration Validation (1 min to 1440 min / 24h, finite integer)
  if (
    typeof durationMinutes !== 'number' ||
    !Number.isFinite(durationMinutes) ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 1 ||
    durationMinutes > 1440
  ) {
    throw new Error(
      `Invalid duration: ${durationMinutes}. Must be a finite integer between 1 and 1440 minutes.`
    );
  }

  // 5. Strict Meeting URL Validation
  try {
    const parsedUrl = new URL(meetingUrl);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error();
    }
  } catch {
    throw new Error(`Invalid meeting URL: "${meetingUrl}". Must be a valid absolute HTTP or HTTPS URL.`);
  }

  // 6. Local Date Construction & DST Transition Handling
  const startDateTime = new Date(year, month - 1, day, hours, minutes, 0);
  if (!Number.isFinite(startDateTime.getTime())) {
    throw new Error(`Failed to resolve local date-time for ${date} ${startTime}.`);
  }

  const endDateTime = new Date(startDateTime.getTime() + durationMinutes * 60 * 1000);
  if (!Number.isFinite(endDateTime.getTime())) {
    throw new Error(`Failed to compute valid end date-time.`);
  }

  return { startDateTime, endDateTime };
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
 * Takes user's local date and time inputs, validates them strictly, and converts them
 * via JavaScript Date to UTC, correctly handling Daylight Saving Time (DST) and avoiding
 * off-by-one day bugs.
 */
export function generateGoogleCalendarUrl(options: ScheduleEventOptions): string {
  const { startDateTime, endDateTime } = validateScheduleEventOptions(options);
  const { title, description, meetingUrl } = options;

  const startIso = formatUtcIsoForCalendar(startDateTime);
  const endIso = formatUtcIsoForCalendar(endDateTime);

  const details = description
    ? `${description.trim()}\n\nJoin OMEN Meeting:\n${meetingUrl}`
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
  validateScheduleEventOptions(options);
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
