import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import BookingWidget from '../components/BookingWidget';
import MapView from '../components/MapView';

export default function ListingDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    try {
      const [lRes, rRes] = await Promise.all([api.get(`/listings/${id}`), api.get(`/reviews/listing/${id}`)]);
      setListing(lRes.data); setReviews(rRes.data);
    } catch (err) { setError(err.response?.data?.message || 'Unable to load this property'); }
  };
  useEffect(() => { loadData(); }, [id]);
  useEffect(() => {
    let active = true;
    if (user) api.get('/wishlist').then(({ data }) => { if (active) setSaved(data.some((x) => x._id === id)); }).catch(() => {});
    else setSaved(false);
    return () => { active = false; };
  }, [id, user?.id]);
  const toggleSaved = async () => {
    if (!user) { navigate('/auth', { state: { from: `/listings/${id}` } }); return; }
    try { const { data } = await api.put(`/wishlist/${id}`); setSaved(data.saved); setNotice(data.message); }
    catch (err) { setError(err.response?.data?.message || 'Could not update wishlist'); }
  };
  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/auth', { state: { from: `/listings/${id}` } }); return; }
    try { await api.post('/reviews', { listingId: id, rating: Number(rating), comment }); setComment(''); setNotice('Your review was submitted.'); await loadData(); }
    catch (err) { setError(err.response?.data?.message || 'Could not submit review'); }
  };

  if (error && !listing) return <main className="container page-space"><p className="error">{error}</p></main>;
  if (!listing) return <p className="container" style={{ padding: '2rem 0' }}>Loading property…</p>;
  const images = listing.images?.length ? listing.images : ['https://placehold.co/1200x800?text=StayScape+Property'];
  const amenities = listing.amenities?.length ? listing.amenities : ['Wi-Fi', 'Comfortable living space'];

  return <main className="container page-space detail-page">
    <div className="detail-title-row"><div><h1>{listing.title}</h1><p className="muted">{listing.location} · ★ {listing.averageRating || 'New'} · {listing.reviewCount || 0} reviews</p></div><button className={`detail-save ${saved ? 'liked' : ''}`} onClick={toggleSaved}>{saved ? '♥ Saved' : '♡ Save'}</button></div>
    <section className="detail-gallery"><div className="detail-main-photo"><img src={images[activeImage] || images[0]} alt={listing.title}/></div><div className="detail-thumbnails">{images.slice(0, 4).map((src, index) => <button type="button" className={activeImage === index ? 'active' : ''} key={`${src}-${index}`} onClick={() => setActiveImage(index)}><img src={src} alt={`${listing.title} ${index + 1}`}/></button>)}</div></section>
    <div className="detail-content-grid"><div className="detail-main-content">
      <section className="detail-host-summary"><div><h2>{listing.propertyType || 'Home'} hosted by {listing.host?.name || 'StayScape host'}</h2><p className="muted">{listing.maxGuests || 2} guests · {listing.bedrooms || 1} bedroom · {listing.beds || 1} bed · {listing.bathrooms || 1} bathroom</p></div><div className="host-avatar">{(listing.host?.name || 'H').charAt(0).toUpperCase()}</div></section>
      <section className="detail-section"><h2>About this place</h2><p>{listing.description}</p></section>
      <section className="detail-section"><h2>What this place offers</h2><div className="amenities-grid">{amenities.map((amenity) => <div key={amenity}>✓ <span>{amenity}</span></div>)}</div></section>
      <section className="detail-section"><h2>Where you'll be</h2><p className="muted">{listing.location}</p><MapView lat={listing.coordinates?.lat} lng={listing.coordinates?.lng} title={listing.title}/></section>
      <section className="detail-section"><h2>★ {listing.averageRating || 'New'} · {reviews.length} reviews</h2>{user ? <form onSubmit={handleReview} className="review-form"><label>Rating<select value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></label><textarea rows="3" placeholder="Share your experience…" value={comment} onChange={(e) => setComment(e.target.value)} required/><button type="submit" className="btn-primary">Submit review</button></form> : <p className="muted">Please <button className="text-button" onClick={() => navigate('/auth', { state: { from: `/listings/${id}` } })}>log in</button> to write a review.</p>}{reviews.map((r) => <article className="detail-review" key={r._id}><strong>{r.author?.name || 'Guest'} · ★ {r.rating}</strong><p>{r.comment}</p>{r.hostResponse && <p className="host-reply"><b>Host response:</b> {r.hostResponse}</p>}</article>)}</section>
    </div><aside className="detail-booking-column"><BookingWidget listing={listing}/></aside></div>
    {(error || notice) && <p className={error ? 'error' : 'success'}>{error || notice}</p>}
  </main>;
}
