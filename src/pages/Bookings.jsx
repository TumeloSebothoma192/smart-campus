import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { canCancel, findClash, formatWhen, validateBooking } from '../services/campusRules.js';
import WeekView from '../components/WeekView.jsx';

export default function Bookings() {
  const [params] = useSearchParams();
  const [bookings, setBookings] = useState([]);
  const [roomId, setRoomId] = useState(params.get('room') || '');
  const [saved, setSaved] = useState('');
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({ startTime: '', endTime: '', purpose: '' });
  const [notice, setNotice] = useState('');

  function load() {
    api.get('/api/bookings/my-bookings')
      .then((response) => setBookings(response.data.bookings || []))
      .catch((err) => {
        setBookings([]);
        setNotice(`Could not load bookings: ${apiError(err)}`);
      });
  }

  useEffect(load, []);
  // Pick a room from the list instead of typing its ID.
  useEffect(() => {
    api.get('/api/rooms')
      .then((response) => {
        const list = response.data.rooms || [];
        setRooms(list);
        if (list.length) setRoomId((current) => current || String(list[0].id));
      })
      .catch(() => {});
  }, []);

  async function createBooking(event) {
    event.preventDefault();
    setSaved('');
    // Check what we can before asking the server: a clear reason beats a generic 400.
    const problem = validateBooking(form);
    if (problem) return setNotice(problem);
    const clash = findClash(form, roomId, bookings);
    if (clash) return setNotice(`You already have this room from ${formatWhen(clash.startTime)} to ${formatWhen(clash.endTime)}.`);
    try {
      await api.post(`/api/bookings/room/${roomId}`, form);
      const room = rooms.find((r) => String(r.id) === String(roomId));
      setSaved(`Booked ${room?.name || 'the room'} for ${formatWhen(form.startTime)}.`);
      setNotice('');
      setForm({ startTime: '', endTime: '', purpose: '' });
      load();
    } catch (err) {
      setNotice(apiError(err));
    }
  }

  async function cancelBooking(id) {
    try {
      await api.put(`/api/bookings/${id}/cancel`);
      load();
    } catch (err) {
      setNotice(apiError(err));
    }
  }

  return (
    <section className="page-grid">
      <PageTitle title="Room Bookings" text="Book rooms and manage your reservations." />
      {notice && <div className="alert warning" role="alert">{notice}</div>}
      {saved && <div className="alert success" role="status">{saved}</div>}
      <WeekView bookings={bookings} onPick={(startTime, endTime) => { setForm((f) => ({ ...f, startTime, endTime })); setNotice(''); setSaved(''); document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' }); }} />
      <form id="booking-form" className="panel form-grid" onSubmit={createBooking}>
        <label>Room
          {rooms.length ? (
            <select value={roomId} onChange={(e) => setRoomId(e.target.value)} required>
              {rooms.map((room) => <option key={room.id} value={room.id}>{room.name}{room.building ? ` (${room.building})` : ''}</option>)}
            </select>
          ) : (
            <input value={roomId} onChange={(e) => setRoomId(e.target.value)} placeholder="Room ID" required />
          )}
        </label>
        <label>Start time<input type="datetime-local" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required /></label>
        <label>End time<input type="datetime-local" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required /></label>
        <label className="full-span">Purpose<input value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required /></label>
        <button className="primary-button full-span">Create Booking</button>
      </form>
      <Table columns={['Room', 'Start', 'End', 'Purpose', 'Status', '']} empty="No bookings yet. Pick a room above." rows={bookings.map((item) => [
        item.roomName || item.roomId, formatWhen(item.startTime), formatWhen(item.endTime), item.purpose, item.status,
        canCancel(item) ? <button className="secondary-button" onClick={() => cancelBooking(item.id)}>Cancel</button> : null,
      ])} />
    </section>
  );
}

function PageTitle({ title, text }) {
  return <div className="page-heading"><span>Campus Resource</span><h2>{title}</h2><p>{text}</p></div>;
}

function Table({ columns, rows, empty }) {
  return <div className="table-card"><table><thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{r.map((cell, j) => <td key={j}>{cell}</td>)}</tr>) : <tr><td colSpan={columns.length}>{empty}</td></tr>}</tbody></table></div>;
}
