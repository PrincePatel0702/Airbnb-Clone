import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
export default function BookingWidget({ listing }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("pay_at_property");
  const [message, setMessage] = useState({ text: "", type: "" });
  const navigate = useNavigate();
  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000),
        )
      : 0;
  const handleBook = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!localStorage.getItem("token")) {
      navigate("/auth");
      return;
    }
    if (user?.role === "host") {
      setMessage({
        text: "Host accounts cannot reserve stays. Please use a guest account.",
        type: "error",
      });
      return;
    }
    if (!nights) {
      setMessage({ text: "Please choose a valid date range.", type: "error" });
      return;
    }
    try {
      await api.post("/bookings", {
        listingId: listing._id,
        checkIn,
        checkOut,
        guests,
        paymentMethod,
      });
      setMessage({
        text: "Reservation created. View its status in My trips.",
        type: "success",
      });
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || "Booking failed",
        type: "error",
      });
    }
  };
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form className="booking-card" onSubmit={handleBook}>
      <h3 style={{ marginBottom: "1rem" }}>
        ₹{listing.pricePerNight.toLocaleString("en-IN")}{" "}
        <span style={{ fontWeight: 400, fontSize: ".95rem" }}>/ night</span>
      </h3>
      <div className="field">
        <label>Check-in</label>
        <input
          type="date"
          min={today}
          value={checkIn}
          onChange={(e) => {
            setCheckIn(e.target.value);
            if (checkOut && e.target.value >= checkOut) setCheckOut("");
          }}
          required
        />
      </div>
      <div className="field">
        <label>Check-out</label>
        <input
          type="date"
          min={checkIn || today}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <label>Guests</label>
        <input
          type="number"
          min="1"
          max={listing.maxGuests || 10}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
        />
      </div>
      <div className="field">
        <label>Payment preference</label>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="pay_at_property">Pay at property</option>
          <option value="upi">UPI (demo / not charged)</option>
          <option value="card">
            Credit or debit card (demo / not charged)
          </option>
          <option value="netbanking">Net banking (demo / not charged)</option>
        </select>
      </div>
      {nights > 0 && (
        <p className="total-line">
          Total ({nights} nights): ₹
          {(nights * listing.pricePerNight).toLocaleString("en-IN")}
        </p>
      )}
      <button type="submit" className="btn-primary" style={{ width: "100%" }}>
        Reserve stay
      </button>
      {message.text && <p className={message.type}>{message.text}</p>}
      <p className="muted payment-note">
        Demo payment options only. No card/UPI details are collected and no
        money is charged.
      </p>
    </form>
  );
}
