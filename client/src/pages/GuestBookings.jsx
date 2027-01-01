import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const date = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export default function GuestBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try {
      const { data } = await api.get("/bookings/my-bookings");
      setBookings(data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load bookings");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const cancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Cancellation failed");
    }
  };
  if (loading)
    return <main className="container page-space">Loading your bookings…</main>;
  return (
    <main className="container page-space">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR TRIPS</p>
          <h1>Booking history</h1>
          <p className="muted">All your reservations in one place.</p>
        </div>
        <Link className="btn-outline" to="/">
          Explore stays
        </Link>
      </div>
      {error && <p className="error">{error}</p>}
      {!bookings.length ? (
        <div className="empty-state">
          <h3>No bookings yet</h3>
          <p>Your confirmed stays will appear here.</p>
          <Link to="/" className="btn-primary">
            Find a stay
          </Link>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((b) => (
            <article className="booking-row" key={b._id}>
              <img
                src={
                  b.listing?.images?.[0] ||
                  "https://placehold.co/220x160?text=Stay"
                }
                alt={b.listing?.title || "Stay"}
              />
              <div className="booking-info">
                <div className="row-between">
                  <h3>{b.listing?.title || "Listing unavailable"}</h3>
                  <span className={`status status-${b.status}`}>
                    {b.status}
                  </span>
                </div>
                <p className="muted">{b.listing?.location}</p>
                <p>
                  {date(b.checkIn)} – {date(b.checkOut)} · {b.guests} guest(s)
                </p>
                <p className="muted">
                  Payment: {b.paymentStatus} ·{" "}
                  {b.paymentMethod?.replaceAll("_", " ")}
                </p>
                <strong>{money(b.totalPrice)}</strong>
                <div className="booking-actions">
                  {b.listing?._id && (
                    <Link
                      to={`/listings/${b.listing._id}`}
                      className="btn-outline"
                    >
                      View stay
                    </Link>
                  )}
                  {!["cancelled", "completed"].includes(b.status) && (
                    <button
                      className="btn-danger"
                      onClick={() => cancel(b._id)}
                    >
                      Cancel booking
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
