import { describe, it, expect } from 'vitest';
import { parseRoute } from './useRoomRouter.js';

describe('Meeting Route Parser (parseRoute)', () => {
  const validUUID = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
  const uppercaseUUID = 'F47AC10B-58CC-4372-A567-0E02B2C3D479';

  it('UT-ROUT-01: parses root path as home view', () => {
    expect(parseRoute('/')).toEqual({
      view: 'home',
      meetingId: null,
      isValidId: true,
    });
    expect(parseRoute('')).toEqual({
      view: 'home',
      meetingId: null,
      isValidId: true,
    });
  });

  it('UT-ROUT-02: parses /room/<valid-uuid> as room view', () => {
    expect(parseRoute(`/room/${validUUID}`)).toEqual({
      view: 'room',
      meetingId: validUUID,
      isValidId: true,
    });
    expect(parseRoute(`/room/${uppercaseUUID}`)).toEqual({
      view: 'room',
      meetingId: validUUID, // normalized to lowercase
      isValidId: true,
    });
  });

  it('UT-ROUT-03: parses direct /<valid-uuid> as room view', () => {
    expect(parseRoute(`/${validUUID}`)).toEqual({
      view: 'room',
      meetingId: validUUID,
      isValidId: true,
    });
  });

  it('UT-ROUT-04: identifies invalid meeting IDs and returns invalid view', () => {
    expect(parseRoute('/room/not-a-valid-uuid')).toEqual({
      view: 'invalid',
      meetingId: 'not-a-valid-uuid',
      isValidId: false,
    });
    expect(parseRoute('/not-a-valid-uuid')).toEqual({
      view: 'invalid',
      meetingId: 'not-a-valid-uuid',
      isValidId: false,
    });
  });

  it('UT-ROUT-05: handles trailing slashes gracefully', () => {
    expect(parseRoute(`/room/${validUUID}/`)).toEqual({
      view: 'room',
      meetingId: validUUID,
      isValidId: true,
    });
  });
});
