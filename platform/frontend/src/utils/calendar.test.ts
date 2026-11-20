import { describe, it, expect } from 'vitest';
import {
  formatUtcIsoForCalendar,
  generateGoogleCalendarUrl,
  generateMeetingInviteText,
  validateScheduleEventOptions,
} from './calendar';

describe('Google Calendar Utilities & Validation', () => {
  const sampleMeeting = {
    title: 'Sprint Planning',
    date: '2026-11-25',
    startTime: '14:30',
    durationMinutes: 45,
    description: 'Weekly team sync on roadmap',
    meetingUrl: 'https://omen.live/room/11111111-2222-3333-4444-555555555555',
  };

  describe('Validation & Boundary Tests', () => {
    it('UT-CAL-VAL-01: accepts valid calendar dates and leap years', () => {
      expect(() =>
        validateScheduleEventOptions({ ...sampleMeeting, date: '2024-02-29' })
      ).not.toThrow(); // 2024 is a leap year
    });

    it('UT-CAL-VAL-02: rejects invalid calendar dates that rollover in JavaScript Date', () => {
      // 2026 is not a leap year -> Feb 29 does not exist
      expect(() =>
        validateScheduleEventOptions({ ...sampleMeeting, date: '2026-02-29' })
      ).toThrowError(/Invalid calendar date/);

      // Feb 31 does not exist
      expect(() =>
        validateScheduleEventOptions({ ...sampleMeeting, date: '2026-02-31' })
      ).toThrowError(/Invalid calendar date/);

      // April only has 30 days -> April 31 does not exist
      expect(() =>
        validateScheduleEventOptions({ ...sampleMeeting, date: '2026-04-31' })
      ).toThrowError(/Invalid calendar date/);

      // November only has 30 days -> Nov 31 does not exist
      expect(() =>
        validateScheduleEventOptions({ ...sampleMeeting, date: '2026-11-31' })
      ).toThrowError(/Invalid calendar date/);
    });

    it('UT-CAL-VAL-03: rejects malformed date format', () => {
      const invalidFormats = ['2026/11/25', '25-11-2026', '2026-1-5', 'tomorrow', ''];
      for (const date of invalidFormats) {
        expect(() =>
          validateScheduleEventOptions({ ...sampleMeeting, date })
        ).toThrowError(/Invalid date format/);
      }
    });

    it('UT-CAL-VAL-04: rejects invalid time values and formats', () => {
      const invalidTimes = ['24:00', '25:30', '12:60', '9:30', '12:5', 'pm', ''];
      for (const startTime of invalidTimes) {
        expect(() =>
          validateScheduleEventOptions({ ...sampleMeeting, startTime })
        ).toThrowError(/Invalid time/);
      }
    });

    it('UT-CAL-VAL-05: rejects invalid or non-finite duration values', () => {
      const invalidDurations = [0, -15, 1.5, NaN, Infinity, 1441];
      for (const durationMinutes of invalidDurations) {
        expect(() =>
          validateScheduleEventOptions({ ...sampleMeeting, durationMinutes })
        ).toThrowError(/Invalid duration/);
      }
    });

    it('UT-CAL-VAL-06: rejects invalid or unsafe meeting URLs', () => {
      const invalidUrls = ['javascript:alert(1)', 'ftp://omen.live', 'not-a-url', ''];
      for (const meetingUrl of invalidUrls) {
        expect(() =>
          validateScheduleEventOptions({ ...sampleMeeting, meetingUrl })
        ).toThrowError(/Invalid meeting URL/);
      }
    });
  });

  describe('URL & Invite Generation', () => {
    it('UT-CAL-01: formats date to compact UTC ISO string', () => {
      const date = new Date(Date.UTC(2026, 5, 15, 12, 0, 0));
      const formatted = formatUtcIsoForCalendar(date);
      expect(formatted).toBe('20260615T120000Z');
    });

    it('UT-CAL-02: generates valid Google Calendar URL with correct parameters', () => {
      const url = generateGoogleCalendarUrl(sampleMeeting);
      expect(url).toContain('https://calendar.google.com/calendar/render?');

      const parsedUrl = new URL(url);
      expect(parsedUrl.searchParams.get('action')).toBe('TEMPLATE');
      expect(parsedUrl.searchParams.get('text')).toBe('Sprint Planning');
      expect(parsedUrl.searchParams.get('location')).toBe(sampleMeeting.meetingUrl);
      expect(parsedUrl.searchParams.get('details')).toContain(sampleMeeting.meetingUrl);
      expect(parsedUrl.searchParams.get('details')).toContain(sampleMeeting.description);

      const dates = parsedUrl.searchParams.get('dates');
      expect(dates).toBeDefined();
      expect(dates).toContain('/');
      const [startIso, endIso] = dates!.split('/');
      expect(startIso.endsWith('Z')).toBe(true);
      expect(endIso.endsWith('Z')).toBe(true);
    });

    it('UT-CAL-03: correctly calculates 45-minute duration delta between start and end ISOs', () => {
      const options = {
        title: 'Short Standup',
        date: '2026-11-20',
        startTime: '10:00',
        durationMinutes: 45,
        meetingUrl: 'https://omen.live/room/sample-uuid',
      };
      const url = generateGoogleCalendarUrl(options);
      const parsedUrl = new URL(url);
      const dates = parsedUrl.searchParams.get('dates')!;
      const [startIso, endIso] = dates.split('/');

      const parseCompactIso = (s: string) => {
        const y = s.slice(0, 4);
        const m = s.slice(4, 6);
        const d = s.slice(6, 8);
        const h = s.slice(9, 11);
        const min = s.slice(11, 13);
        return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(h), Number(min)));
      };

      const start = parseCompactIso(startIso);
      const end = parseCompactIso(endIso);
      const deltaMinutes = (end.getTime() - start.getTime()) / (60 * 1000);

      expect(deltaMinutes).toBe(45);
    });

    it('UT-CAL-04: provides fallback title if omitted', () => {
      const options = {
        title: '',
        date: '2026-11-20',
        startTime: '10:00',
        durationMinutes: 30,
        meetingUrl: 'https://omen.live/room/sample-uuid',
      };
      const url = generateGoogleCalendarUrl(options);
      const parsedUrl = new URL(url);
      expect(parsedUrl.searchParams.get('text')).toBe('OMEN Video Meeting');
    });

    it('UT-CAL-05: generates human-readable meeting invite text for clipboard copying', () => {
      const invite = generateMeetingInviteText(sampleMeeting);
      expect(invite).toContain("You're invited to join: Sprint Planning");
      expect(invite).toContain('Date: 2026-11-25');
      expect(invite).toContain('Time: 14:30 (45 min)');
      expect(invite).toContain(`Join Meeting: ${sampleMeeting.meetingUrl}`);
      expect(invite).toContain('Powered by OMEN');
    });
  });
});
