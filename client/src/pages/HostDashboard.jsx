import { useEffect, useState } from "react";
import api from "../api/axios";
const fmt = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export default function HostDashboard() {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({
    title: "",
    location: "",
    category: "Villa",
    pricePerNight: 2500,
    description: "",
    images: "",
  });
  const [responses, setResponses] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const load = async () => {
    try {
      const [l, b] = await Promise.all([
        api.get("/listings/my/listings"),
        api.get("/bookings/host-bookings"),
      ]);
      setListings(l.data);
      setBookings(b.data);
      const reviewResults = await Promise.all(
        l.data.map((x) => api.get(`/reviews/listing/${x._id}`)),
      );
      setReviews(
        reviewResults.flatMap((x) =>
          x.data.map((r) => ({ ...r, listingTitle: r.listing?.title })),
        ),
      );
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load host dashboard");
    }
  };
  useEffect(() => {
    load();
  }, []);
  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/listings", {
        ...form,
        pricePerNight: Number(form.pricePerNight),
        images: form.images ? [form.images] : [],
        propertyType: form.category === "Villa" ? "Villa" : "Home",
        maxGuests: Number(form.maxGuests || 2),
        amenities: form.amenities ? form.amenities.split(",").map((x) => x.trim()).filter(Boolean) : [],
      });
      setForm({
        title: "",
        location: "",
        category: "Villa",
        pricePerNight: 2500,
        description: "",
        images: "",
      });
      setNotice("Listing published.");
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not publish listing");
    }
  };
  const handleEditSave = async (e) => {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      await api.patch(`/listings/${editing._id}`, {
        title: editing.title, location: editing.location, description: editing.description,
        pricePerNight: Number(editing.pricePerNight), maxGuests: Number(editing.maxGuests),
        propertyType: editing.propertyType || "Home", category: editing.category || "Stay",
        images: editing.image ? [editing.image] : editing.images || []
      });
      setEditing(null); setNotice("Listing updated successfully."); await load();
    } catch (e) { setError(e.response?.data?.message || "Could not update listing"); }
    finally { setSaving(false); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await api.delete(`/listings/${id}`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  };
  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      setNotice(`Booking ${status}.`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update booking");
    }
  };
  const respond = async (id) => {
    try {
      await api.patch(`/reviews/${id}/response`, { response: responses[id] });
      setNotice("Response posted.");
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not post response");
    }
  };
  const revenue = bookings
    .filter((b) => b.status !== "cancelled" && b.paymentStatus === "paid")
    .reduce((sum, b) => sum + b.totalPrice, 0);
  return (
    <main className="container page-space">
      <div className="page-heading">
        <div>
          <p className="eyebrow">HOST SPACE</p>
          <h1>Host dashboard</h1>
          <p className="muted">
            Manage your properties, guest reservations and reviews.
          </p>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {notice && <p className="success">{notice}</p>}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Your listings</span>
          <strong>{listings.length}</strong>
        </div>
        <div className="stat-card">
          <span>Total reservations</span>
          <strong>{bookings.length}</strong>
        </div>
        <div className="stat-card">
          <span>Active reservations</span>
          <strong>
            {
              bookings.filter((b) =>
                ["pending", "confirmed"].includes(b.status),
              ).length
            }
          </strong>
        </div>
        <div className="stat-card">
          <span>Recorded paid amount</span>
          <strong>₹{revenue.toLocaleString("en-IN")}</strong>
        </div>
      </div>
      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Your listings</h2>
          <span className="muted">{listings.length} properties</span>
        </div>
        <div className="host-listings">
          {listings.map((item) => (
            <article className="host-listing" key={item._id}>
              <img
                src={
                  item.images?.[0] || "https://placehold.co/120x90?text=Stay"
                }
                alt={item.title}
              />
              <div>
                <strong>{item.title}</strong>
                <p className="muted">
                  {item.location} · ₹{item.pricePerNight}/night
                </p>
              </div>
              <div className="host-listing-actions">
                <button className="btn-outline btn-small" onClick={() => setEditing({ ...item, image: item.images?.[0] || "" })}>Edit</button>
                <button className="btn-danger" onClick={() => handleDelete(item._id)}>Delete</button>
              </div>
            </article>
          ))}
          {!listings.length && (
            <p className="muted">You have not published any listings yet.</p>
          )}
        </div>
      </section>
      {editing && <div className="edit-listing-overlay" role="dialog" aria-modal="true" aria-label="Edit listing"><form className="edit-listing-modal" onSubmit={handleEditSave}><div className="section-heading"><h2>Edit property</h2><button type="button" className="text-button" onClick={() => setEditing(null)}>Close ✕</button></div><div className="form-two"><div className="field"><label>Title</label><input value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></div><div className="field"><label>Location</label><input value={editing.location || ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} required /></div><div className="field"><label>Price per night (₹)</label><input type="number" min="1" value={editing.pricePerNight || ""} onChange={(e) => setEditing({ ...editing, pricePerNight: e.target.value })} required /></div><div className="field"><label>Maximum guests</label><input type="number" min="1" value={editing.maxGuests || 1} onChange={(e) => setEditing({ ...editing, maxGuests: e.target.value })} required /></div></div><div className="field"><label>Property image URL</label><input type="url" value={editing.image || ""} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></div><div className="field"><label>Description</label><textarea rows="4" value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required /></div><button className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button></form></div>}
      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Guest reservations</h2>
          <span className="muted">Only bookings for your own listings</span>
        </div>
        {!bookings.length ? (
          <p className="muted">No reservations yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Stay / Guest</th>
                  <th>Dates</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status / Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <strong>{b.listing?.title || "Listing"}</strong>
                      <br />
                      <span className="muted">
                        {b.guest?.name || "Guest"} · {b.guest?.email || ""}
                      </span>
                    </td>
                    <td>
                      {fmt(b.checkIn)} – {fmt(b.checkOut)}
                    </td>
                    <td>{b.guests}</td>
                    <td>₹{Number(b.totalPrice).toLocaleString("en-IN")}</td>
                    <td>
                      {b.paymentStatus}
                      <br />
                      <span className="muted">
                        {b.paymentMethod?.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td>
                      <span className={`status status-${b.status}`}>
                        {b.status}
                      </span>
                      <div className="table-actions">
                        {b.status === "pending" && (
                          <button
                            className="btn-small"
                            onClick={() => updateStatus(b._id, "confirmed")}
                          >
                            Confirm
                          </button>
                        )}
                        {["pending", "confirmed"].includes(b.status) && (
                          <button
                            className="btn-small danger-small"
                            onClick={() => updateStatus(b._id, "cancelled")}
                          >
                            Cancel
                          </button>
                        )}
                        {b.status === "confirmed" && (
                          <button
                            className="btn-small"
                            onClick={() => updateStatus(b._id, "completed")}
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Guest reviews</h2>
        </div>
        {reviews.length ? (
          reviews.map((r) => (
            <article className="review-card" key={r._id}>
              <strong>
                {r.author?.name || "Guest"} · ★ {r.rating}
              </strong>
              <p>{r.comment}</p>
              {r.hostResponse ? (
                <p className="host-reply">
                  <b>Your response:</b> {r.hostResponse}
                </p>
              ) : (
                <div className="response-form">
                  <textarea
                    rows="2"
                    placeholder="Write a public response…"
                    value={responses[r._id] || ""}
                    onChange={(e) =>
                      setResponses({ ...responses, [r._id]: e.target.value })
                    }
                  />
                  <button
                    className="btn-outline"
                    onClick={() => respond(r._id)}
                  >
                    Respond
                  </button>
                </div>
              )}
            </article>
          ))
        ) : (
          <p className="muted">No reviews yet.</p>
        )}
      </section>
      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Publish a new listing</h2>
        </div>
        <form className="listing-form" onSubmit={handleCreate}>
          <div className="form-two">
            <div className="field">
              <label>Property title</label>
              <input
                placeholder="e.g. Cozy city apartment"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Location</label>
              <input
                placeholder="City, country"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {["Villa", "Beach", "Mountain", "City", "Stay"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Price per night (₹)</label>
              <input
                type="number"
                min="1"
                value={form.pricePerNight}
                onChange={(e) =>
                  setForm({ ...form, pricePerNight: e.target.value })
                }
                required
              />
            </div>
          </div>
          <div className="form-two"><div className="field"><label>Maximum guests</label><input type="number" min="1" value={form.maxGuests || 2} onChange={(e) => setForm({ ...form, maxGuests: e.target.value })} /></div><div className="field"><label>Amenities (comma separated)</label><input placeholder="Wi-Fi, Pool, Kitchen" value={form.amenities || ""} onChange={(e) => setForm({ ...form, amenities: e.target.value })} /></div></div>
          <div className="field">
            <label>Image URL</label>
            <input
              type="url"
              placeholder="https://…"
              value={form.images}
              onChange={(e) => setForm({ ...form, images: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              rows="4"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
            />
          </div>
          <button className="btn-primary">Publish listing</button>
        </form>
      </section>
    </main>
  );
}
