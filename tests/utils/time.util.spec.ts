import { describe, it, expect } from 'vitest';

import {
  formatTime,
  isHour12,
  isTimeAllowed,
  minutesToTime,
  nearestTime,
  parseTime,
  timeToMinutes,
} from '@/utils/time.util';

describe('parseTime', () => {
  it.each([
    ['8', '08:00'],
    ['830', '08:30'],
    ['0830', '08:30'],
    ['8:30', '08:30'],
    ['8.30', '08:30'],
    ['17:05', '17:05'],
    ['17:05:30', '17:05'],
    [' 8:30 pm ', '20:30'],
    ['8p', '20:00'],
    ['12 am', '00:00'],
    ['12:15 p.m.', '12:15'],
  ])('reads %s as %s', (text, time) => {
    expect(parseTime(text)).toBe(time);
  });

  it.each(['', 'noon', '24:00', '8:60', '13 pm', '0 am', '12345'])('rejects "%s"', (text) => {
    expect(parseTime(text)).toBeNull();
  });
});

describe('timeToMinutes and minutesToTime', () => {
  it('convert both ways and drop seconds', () => {
    expect(timeToMinutes('08:30')).toBe(510);
    expect(timeToMinutes('08:30:59')).toBe(510);
    expect(minutesToTime(510)).toBe('08:30');
  });

  it('return null for what is not a time', () => {
    expect(timeToMinutes(null)).toBeNull();
    expect(timeToMinutes('25:00')).toBeNull();
  });
});

describe('formatTime', () => {
  it('formats on a 24-hour or 12-hour clock', () => {
    expect(formatTime('20:05', 'HH:mm')).toBe('20:05');
    expect(formatTime('20:05', 'hh:mm a')).toBe('08:05 PM');
    expect(formatTime(null, 'HH:mm')).toBe('');
  });
});

describe('isHour12', () => {
  it('looks for 12-hour tokens outside quoted text', () => {
    expect(isHour12('hh:mm a')).toBe(true);
    expect(isHour12('HH:mm')).toBe(false);
    expect(isHour12("HH:mm 'hrs a day'")).toBe(false);
  });
});

describe('time limits', () => {
  it('checks min, max and step', () => {
    const limits = { min: '08:00', max: '17:00', step: 15 };
    expect(isTimeAllowed(8 * 60 + 15, limits)).toBe(true);
    expect(isTimeAllowed(8 * 60 + 10, limits)).toBe(false);
    expect(isTimeAllowed(7 * 60 + 45, limits)).toBe(false);
  });

  it('moves a time to the nearest allowed one', () => {
    expect(nearestTime('08:20', { step: 15 })).toBe('08:15');
    expect(nearestTime('06:00', { min: '08:10', step: 15 })).toBe('08:15');
    expect(nearestTime('23:00', { max: '17:00' })).toBe('17:00');
    expect(nearestTime('09:00', { min: '12:00', max: '10:00' })).toBe('09:00');
  });
});
