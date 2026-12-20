import { SystemClockAdapter } from './system-clock.adapter';

describe('SystemClockAdapter', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns the current system time', () => {
    const now = new Date('2026-12-19T12:00:00.000Z');
    jest.useFakeTimers().setSystemTime(now);

    expect(new SystemClockAdapter().now()).toEqual(now);
  });
});
