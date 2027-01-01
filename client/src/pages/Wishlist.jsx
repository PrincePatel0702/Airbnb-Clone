import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Wishlist({ user }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!user) { navigate('/auth', { state: { from: '/wishlist' } }); return; }
    let active = true;
    api.get('/wishlist').then(({ data }) => { if (active) setItems(data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Could not load wishlist'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user, navigate]);
  const remove = async (id) => {
    try { await api.put(`/wishlist/${id}`); setItems((old) => old.filter((x) => x._id !== id)); }
    catch (err) { setError(err.response?.data?.message || 'Could not update wishlist'); }
  };
  return <main className="container page-space wishlist-page">
    <div className="page-heading"><div><p className="eyebrow">YOUR SAVED PLACES</p><h1>Wishlists</h1><p className="muted">Keep the stays you love in one place.</p></div></div>
    {loading ? <p>Loading your saved stays…</p> : error ? <p className="error">{error}</p> : !items.length ? <div className="empty-state"><h2>Your wishlist is waiting</h2><p className="muted">Tap the heart on a stay to save it here.</p><Link className="btn-primary inline-button" to="/">Explore stays</Link></div> : <div className="discovery-grid">{items.map((item) => <article className="discovery-card" key={item._id}>
      <Link to={`/listings/${item._id}`} className="discovery-card-link"><div className="discovery-image-wrapper"><img src={item.images?.[0] || 'https://placehold.co/700x500?text=Stay'} alt={item.title}/></div><div className="discovery-card-details"><div className="listing-location"><strong>{item.location}</strong><span>★ {item.averageRating || 'New'}</span></div><p>{item.title}</p><div className="listing-price"><strong>₹{Number(item.pricePerNight).toLocaleString('en-IN')}</strong> night</div></div></Link>
      <button className="favorite-button listing-favorite liked" aria-label="Remove from wishlist" onClick={() => remove(item._id)}>♥</button>
    </article>)}</div>}
  </main>;
}
