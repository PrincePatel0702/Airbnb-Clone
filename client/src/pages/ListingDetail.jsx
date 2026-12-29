import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import BookingWidget from '../components/BookingWidget';
import MapView from '../components/MapView';

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const loadData = async () => {
    const [lRes, rRes] = await Promise.all([
      api.get(`/listings/${id}`),
      api.get(`/reviews/listing/${id}`)
    ]);
    setListing(lRes.data);
    setReviews(rRes.data);
  };

  useEffect(() => { loadData(); }, [id]);

  const handleReview = async (e) => {
    e.preventDefault();
    await api.post('/reviews', { listingId: id, rating, comment });
    setComment('');
    loadData();
  };

  if (!listing) return <p className="container" style={{ padding: '2rem 0' }}>Loading...</p>;

  return (
    <main className="container detail-layout">
      <div>
        <h1>{listing.title}</h1>
        <p style={{ color: '#717171', margin: '0.25rem 0 1rem' }}>
          {listing.location} · ★ {listing.averageRating || 'New'} ({listing.reviewCount} reviews)
        </p>
        <img className="detail-img" src={listing.images?.[0] || 'https://placehold.co/800x450'} alt={listing.title} />
        <p style={{ margin: '1rem 0', lineHeight: 1.6 }}>{listing.description}</p>

        <h3 style={{ marginTop: '1.5rem' }}>Location</h3>
        <MapView lat={listing.coordinates?.lat} lng={listing.coordinates?.lng} title={listing.title} />

        <h3 style={{ marginTop: '2rem' }}>Reviews</h3>
        <form onSubmit={handleReview} style={{ margin: '1rem 0' }}>
          <div className="field">
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
            </select>
          </div>
          <div className="field">
            <textarea rows="2" placeholder="Write a review..." value={comment} onChange={(e) => setComment(e.target.value)} required />
          </div>
          <button type="submit" className="btn-outline">Submit Review</button>
        </form>
        {reviews.map((r) => (
          <div key={r._id} style={{ borderTop: '1px solid #eee', padding: '0.75rem 0' }}>
            <strong>{r.author?.name}</strong> · ★ {r.rating}
            <p style={{ color: '#555', marginTop: '0.2rem' }}>{r.comment}</p>
          </div>
        ))}
      </div>

      <BookingWidget listing={listing} />
    </main>
  );
}