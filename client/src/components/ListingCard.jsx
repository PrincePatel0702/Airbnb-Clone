import { Link } from 'react-router-dom';

export default function ListingCard({ listing }) {
  const img = listing.images?.[0] || 'https://placehold.co/600x400?text=Stay';
  return (
    <Link to={`/listings/${listing._id}`} className="card">
      <img src={img} alt={listing.title} loading="lazy" />
      <div className="card-meta">
        <span>{listing.location}</span>
        <span>★ {listing.averageRating || 'New'}</span>
      </div>
      <div className="card-sub">{listing.title}</div>
      <div style={{ marginTop: '0.25rem', fontWeight: 600 }}>
        ₹{listing.pricePerNight} <span style={{ fontWeight: 400, color: '#717171' }}>/ night</span>
      </div>
    </Link>
  );
}