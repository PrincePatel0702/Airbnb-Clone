import { useState } from 'react';
import api from '../api/axios';

export default function BookingWidget({ listing }) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState({ text: '', type: '' });

  const nights =
    checkIn && checkOut
      ? Math.max(0, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)))
      : 0;

  const handleBook = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    try {
      await api.post('/bookings', { listingId: listing._id, checkIn, checkOut, guests });
      setMessage({ text: 'Booking confirmed!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Booking failed (sign in first)', type: 'error' });
    }
  };

  return (
    <form className="booking-card" onSubmit={handleBook}>
      <h3 style={{ marginBottom: '1rem' }}>₹{listing.pricePerNight} <span style={{ fontWeight: 400, fontSize: '0.95rem' }}>/ night</span></h3>
      <div className="field">
        <label>Check-in</label>
        <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required />
      </div>
      <div className="field">
        <label>Check-out</label>
        <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} required />
      </div>
      <div className="field">
        <label>Guests</label>
        <input type="number" min="1" max={listing.maxGuests} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
      </div>
      {nights > 0 && (
        <p style={{ marginBottom: '0.75rem', fontWeight: 600 }}>
          Total ({nights} nights): ₹{nights * listing.pricePerNight}
        </p>
      )}
      <button type="submit" className="btn-primary" style={{ width: '100%' }}>Reserve</button>
      {message.text && <p className={message.type}>{message.text}</p>}
    </form>
  );
}