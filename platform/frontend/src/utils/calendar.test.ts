import { describe, it, expect } from 'vitest';
import {
  formatUtcIsoForCalendar,
  generateGoogleCalendarUrl,
  generateMeetingInviteText,
} from './calendar';

describe('Google Calendar Utilities', () => {
  const sampleMeeting = {
    title: 'Sprint Planning',
    date: '2026-11-25',
    startTime: '14:30',
    durationMinutes: 45,
    description: 'Weekly team sync on roadmap',
    meetingUrl: 'https://omen.live/room/11111111-2222-3333-4444-555555555555',
  };

  it('UT-CAL-01: formats date to compact UTC ISO string', () => {
    // 2026-06-15T12:00:00Z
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

    // Parse back to dates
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
