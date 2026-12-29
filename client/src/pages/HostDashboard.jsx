import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function HostDashboard() {
  const [listings, setListings] = useState([]);
  const [form, setForm] = useState({
    title: '', location: '', category: 'Villa', pricePerNight: 2500, description: '', images: ''
  });

  const loadListings = async () => {
    const { data } = await api.get('/listings/my/listings');
    setListings(data);
  };

  useEffect(() => { loadListings(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/listings', {
      ...form,
      pricePerNight: Number(form.pricePerNight),
      images: form.images ? [form.images] : []
    });
    setForm({ title: '', location: '', category: 'Villa', pricePerNight: 2500, description: '', images: '' });
    loadListings();
  };

  const handleDelete = async (id) => {
    await api.delete(`/listings/${id}`);
    loadListings();
  };

  return (
    <main className="container detail-layout">
      <div>
        <h2>Your Listings</h2>
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          {listings.map((item) => (
            <div key={item._id} style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{item.title}</strong>
                <div style={{ color: '#717171', fontSize: '0.88rem' }}>{item.location} · ₹{item.pricePerNight}/night</div>
              </div>
              <button className="btn-outline" onClick={() => handleDelete(item._id)}>Delete</button>
            </div>
          ))}
        </div>
      </div>

      <form className="booking-card" onSubmit={handleCreate}>
        <h3 style={{ marginBottom: '1rem' }}>Add New Listing</h3>
        <div className="field"><input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
        <div className="field"><input placeholder="Location (e.g., Goa, India)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required /></div>
        <div className="field"><input placeholder="Image URL" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} /></div>
        <div className="field"><input type="number" placeholder="Price per night" value={form.pricePerNight} onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })} required /></div>
        <div className="field"><textarea rows="3" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></div>
        <button type="submit" className="btn-primary" style={{ width: '100%' }}>Publish Listing</button>
      </form>
    </main>
  );
}