import { describe, expect, it } from 'vitest';
import { availabilityLabel, canCancel, findClash, formatWhen, personalSources, upcomingBookings, validateBooking } from './campusRules.js';

const NOW = new Date('2026-12-16T08:00:00');
const at = (h, day = 16) => `2026-12-${day}T${String(h).padStart(2, '0')}:00`;

describe('validateBooking', () => {
  it('accepts a normal slot', () => {
    expect(validateBooking({ startTime: at(10), endTime: at(12) }, NOW)).toBeNull();
  });
  it('rejects missing, reversed, past and over-long slots with a plain reason', () => {
    expect(validateBooking({ startTime: '', endTime: at(12) }, NOW)).toMatch(/start and an end/);
    expect(validateBooking({ startTime: at(12), endTime: at(10) }, NOW)).toMatch(/after the start/);
    expect(validateBooking({ startTime: at(6), endTime: at(7) }, NOW)).toMatch(/already passed/);
    expect(validateBooking({ startTime: at(9), endTime: at(18) }, NOW)).toMatch(/at most 8 hours/);
  });
});

describe('findClash', () => {
  const bookings = [
    { id: 1, roomId: 3, startTime: at(10), endTime: at(12), status: 'CONFIRMED' },
    { id: 2, roomId: 3, startTime: at(14), endTime: at(15), status: 'CANCELLED' },
  ];
  it('finds an overlap in the same room', () => {
    expect(findClash({ startTime: at(11), endTime: at(13) }, '3', bookings)?.id).toBe(1);
  });
  it('allows back-to-back slots, other rooms and cancelled bookings', () => {
    expect(findClash({ startTime: at(12), endTime: at(13) }, 3, bookings)).toBeNull();
    expect(findClash({ startTime: at(11), endTime: at(13) }, 4, bookings)).toBeNull();
    expect(findClash({ startTime: at(14), endTime: at(15) }, 3, bookings)).toBeNull();
  });
});

describe('upcoming bookings and cancelling', () => {
  const bookings = [
    { id: 'late', startTime: at(15), endTime: at(16), status: 'CONFIRMED' },
    { id: 'past', startTime: at(9, 15), endTime: at(10, 15), status: 'CONFIRMED' },
    { id: 'soon', startTime: at(9), endTime: at(10), status: 'PENDING' },
    { id: 'off', startTime: at(11), endTime: at(12), status: 'Cancelled' },
  ];
  it('lists active future bookings, soonest first', () => {
    expect(upcomingBookings(bookings, NOW).map((b) => b.id)).toEqual(['soon', 'late']);
  });
  it('only offers cancel for active bookings that have not ended', () => {
    expect(bookings.map((b) => canCancel(b, NOW))).toEqual([true, false, true, false]);
  });
});

describe('labels', () => {
  it('turns the raw availability flag into words', () => {
    expect(availabilityLabel(true)).toBe('Available');
    expect(availabilityLabel(false)).toBe('In use');
    expect(availabilityLabel('false')).toBe('In use');
  });
  it('formats dates readably and keeps unknown text as it is', () => {
    expect(formatWhen('2026-12-16T10:00')).toMatch(/16 Dec/);
    expect(formatWhen('next week')).toBe('next week');
    expect(formatWhen(null)).toBe('—');
  });
});

describe('personal dashboard counts', () => {
  it('counts what matters to the person, from endpoints their role may call', () => {
    const s = personalSources('STUDENT');
    expect(s.Notifications.count([{ read: false }, { read: true }, {}])).toBe(2);
    expect(s.Appointments.url).toBe('/api/appointments/myAppointments');
    expect(personalSources('LECTURER').Appointments.url).toBe('/api/appointments/lecturer/appointments');
    expect(s.Maintenance.count([{ status: 'OPEN' }, { status: 'RESOLVED' }, { status: 'In progress' }])).toBe(2);
  });
});
