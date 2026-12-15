// Small, pure rules the pages share. Kept free of React and the API so they can be unit-tested.

export const MAX_BOOKING_HOURS = 8;

const isCancelled = (b) => /cancel|reject|declin/i.test(String(b?.status || ''));
const toDate = (v) => (v instanceof Date ? v : new Date(v));

/** "Tue 16 Dec, 10:00" for a date-time the backend sends as ISO text. Falls back to the raw text. */
export function formatWhen(value) {
  if (!value) return '—';
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
}

/** A plain reason the booking can't be made, or null when it is fine. */
export function validateBooking({ startTime, endTime }, now = new Date()) {
  if (!startTime || !endTime) return 'Choose a start and an end time.';
  const start = toDate(startTime);
  const end = toDate(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 'Those times are not valid dates.';
  if (end <= start) return 'The end time must be after the start time.';
  if (start < new Date(toDate(now).getTime() - 5 * 60_000)) return 'That start time has already passed.';
  if (end - start > MAX_BOOKING_HOURS * 3_600_000) return `A booking can be at most ${MAX_BOOKING_HOURS} hours.`;
  return null;
}

/** An existing active booking for the same room that overlaps the requested slot, if any. */
export function findClash({ startTime, endTime }, roomId, bookings = []) {
  const start = toDate(startTime);
  const end = toDate(endTime);
  return bookings.find((b) => String(b.roomId) === String(roomId) && !isCancelled(b)
    && toDate(b.startTime) < end && start < toDate(b.endTime)) || null;
}

/** Active bookings that have not ended yet, soonest first. */
export function upcomingBookings(bookings = [], now = new Date()) {
  const t = toDate(now);
  return bookings
    .filter((b) => !isCancelled(b) && toDate(b.endTime) > t)
    .sort((a, b) => toDate(a.startTime) - toDate(b.startTime));
}

export const canCancel = (b, now = new Date()) => !isCancelled(b) && toDate(b.endTime) > toDate(now);

/** "Available" / "In use" instead of the raw true / false the API sends. */
export const availabilityLabel = (isAvailable) => (isAvailable === false || isAvailable === 'false' ? 'In use' : 'Available');

/**
 * What each dashboard card counts for a signed-in person who is not an admin: their own data,
 * from endpoints their role may call. `count` turns the list into the number on the card.
 */
export function personalSources(role) {
  const lecturer = role === 'LECTURER';
  return {
    Rooms: { url: '/api/rooms', key: 'rooms', count: (xs) => xs.filter((r) => availabilityLabel(r.isAvailable) === 'Available').length, detail: 'rooms free to book' },
    Bookings: { url: '/api/bookings/my-bookings', key: 'bookings', count: (xs) => upcomingBookings(xs).length, detail: 'upcoming bookings' },
    Modules: { url: '/api/modules/all-modules', key: 'modules', count: (xs) => xs.length, detail: 'modules on offer' },
    Appointments: {
      url: lecturer ? '/api/appointments/lecturer/appointments' : '/api/appointments/myAppointments',
      key: 'appointments', count: (xs) => xs.filter((a) => /pend/i.test(String(a.status || ''))).length, detail: 'appointments awaiting a reply',
    },
    Notifications: { url: '/api/notifications/getNotifications', key: 'notifications', count: (xs) => xs.filter((n) => !n.read).length, detail: 'unread messages' },
    Timetables: { url: '/api/timetables/myTimetable', key: 'timetable', count: (xs) => xs.length, detail: 'sessions on your timetable' },
    Maintenance: {
      url: role === 'DEPARTMENT_MANAGER' ? '/api/maintenance/all' : '/api/maintenance/my-issues',
      key: 'issues', count: (xs) => xs.filter((i) => !/resolv|clos|done|complet/i.test(String(i.status || ''))).length, detail: 'open issues',
    },
  };
}

// ---- Week calendar -------------------------------------------------------------------------
export const DAY_START = 7;
export const DAY_END = 21;
const pad = (n) => String(n).padStart(2, '0');
/** "2026-12-14T09:00" in local time, the format datetime-local inputs use. */
export const localInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** Monday 00:00 of the week that contains `date`. */
export function startOfWeek(date = new Date()) {
  const d = new Date(toDate(date));
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/**
 * Seven days, each with the active bookings that touch its 07:00-21:00 window, placed as
 * percentages of that window so the view can draw them as blocks.
 */
export function weekLayout(bookings = [], weekStart = startOfWeek()) {
  const span = (DAY_END - DAY_START) * 60;
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(weekStart);
    day.setDate(day.getDate() + i);
    const open = new Date(day); open.setHours(DAY_START, 0, 0, 0);
    const close = new Date(day); close.setHours(DAY_END, 0, 0, 0);
    const items = bookings
      .filter((b) => !isCancelled(b) && toDate(b.startTime) < close && toDate(b.endTime) > open)
      .map((b) => {
        const from = Math.max(toDate(b.startTime), open);
        const to = Math.min(toDate(b.endTime), close);
        return {
          id: b.id, label: b.roomName || `Room ${b.roomId}`, purpose: b.purpose,
          top: ((from - open) / 60_000 / span) * 100, height: ((to - from) / 60_000 / span) * 100,
        };
      });
    return { date: day, items };
  });
}
