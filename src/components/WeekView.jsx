import { useMemo, useState } from 'react';
import { DAY_END, DAY_START, localInput, startOfWeek, weekLayout } from '../services/campusRules.js';

const HOURS = Array.from({ length: DAY_END - DAY_START }, (_, i) => DAY_START + i);

/** Your bookings for one week. Clicking a free hour starts a one-hour booking in the form. */
export default function WeekView({ bookings, onPick }) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek());
  const days = useMemo(() => weekLayout(bookings, weekStart), [bookings, weekStart]);
  const shift = (n) => setWeekStart((w) => { const d = new Date(w); d.setDate(d.getDate() + 7 * n); return d; });
  const label = `${days[0].date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })} to ${days[6].date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}`;
  const now = new Date();

  return (
    <section className="panel week" aria-label="Your bookings this week">
      <div className="week-head">
        <h3>Your week</h3>
        <div className="row-actions">
          <button type="button" className="secondary-button" onClick={() => shift(-1)} aria-label="Previous week">←</button>
          <span aria-live="polite">{label}</span>
          <button type="button" className="secondary-button" onClick={() => shift(1)} aria-label="Next week">→</button>
          <button type="button" className="secondary-button" onClick={() => setWeekStart(startOfWeek())}>This week</button>
        </div>
      </div>
      <div className="week-grid">
        <div className="week-hours" aria-hidden="true">
          {HOURS.map((h) => <span key={h}>{String(h).padStart(2, '0')}:00</span>)}
        </div>
        {days.map(({ date, items }) => (
          <div key={date.toISOString()} className="week-day">
            <div className="week-day-name">{date.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric' })}</div>
            <div className="week-col">
              {HOURS.map((h) => {
                const start = new Date(date); start.setHours(h, 0, 0, 0);
                const end = new Date(start); end.setHours(h + 1);
                const past = end <= now;
                return (
                  <button key={h} type="button" className="week-slot" disabled={past}
                    aria-label={`Book ${start.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })} at ${h}:00`}
                    onClick={() => onPick(localInput(start), localInput(end))} />
                );
              })}
              {items.map((b) => (
                <div key={b.id} className="week-block" style={{ top: `${b.top}%`, height: `${b.height}%` }} title={`${b.label}: ${b.purpose || ''}`}>
                  <b>{b.label}</b><span>{b.purpose}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
