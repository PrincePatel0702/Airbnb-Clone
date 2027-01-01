import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const originalExperiences = [
  { title: 'Discover beautiful coastal escapes', location: 'Goa, India', price: '₹3,500', rating: '5.0', image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=700' },
  { title: 'Explore amazing architecture', location: 'Jaipur, India', price: '₹2,500', rating: '4.9', image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=700' },
  { title: 'Enjoy a mountain adventure', location: 'Manali, India', price: '₹4,200', rating: '5.0', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700' },
  { title: 'Experience local food culture', location: 'Delhi, India', price: '₹1,800', rating: '4.8', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700' },
  { title: 'Relax beside the ocean', location: 'Kerala, India', price: '₹3,000', rating: '4.9', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700' },
  { title: 'Discover local traditions', location: 'Udaipur, India', price: '₹2,200', rating: '5.0', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=700' }
];
const amenityOptions = ['Wi-Fi', 'Pool', 'Kitchen', 'Free parking', 'Air conditioning', 'Washer'];

function Carousel({ title, subtitle, children }) {
  const [offset, setOffset] = useState(0);
  return <section className="discovery-section"><div className="section-title-row"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><div className="carousel-controls"><button onClick={() => setOffset(Math.max(0, offset - 1))} disabled={offset === 0} aria-label="Previous">‹</button><button onClick={() => setOffset(Math.min(3, offset + 1))} aria-label="Next">›</button></div></div><div className="carousel-viewport"><div className="carousel-track" style={{ '--carousel-offset': offset }}>{children}</div></div></section>;
}

function ListingCard({ item, saved, onToggle }) {
  return <article className="discovery-card"><Link to={`/listings/${item._id}`} className="discovery-card-link"><div className="discovery-image-wrapper"><img src={item.images?.[0] || 'https://placehold.co/700x500?text=Stay'} alt={item.title} loading="lazy"/><span className="trending-badge">Guest favourite</span></div><div className="discovery-card-details"><div className="listing-location"><strong>{item.location}</strong><span>★ {item.averageRating || 'New'}</span></div><p>{item.title}</p><div className="listing-price"><strong>₹{Number(item.pricePerNight).toLocaleString('en-IN')}</strong> night</div><small className="card-capacity">Up to {item.maxGuests || 2} guests · {item.propertyType || 'Home'}</small></div></Link><button type="button" className={`favorite-button listing-favorite ${saved ? 'liked' : ''}`} onClick={() => onToggle(item._id)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}>{saved ? '♥' : '♡'}</button></article>;
}

export default function Home({ searchQuery, category = 'All', user }) {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ minPrice: '', maxPrice: '', guests: 1, propertyType: 'Any', amenities: [], sort: 'recommended' });

  const params = useMemo(() => ({ q: searchQuery || undefined, category: category || 'All', minPrice: filters.minPrice || undefined, maxPrice: filters.maxPrice || undefined, guests: Number(filters.guests) > 1 ? filters.guests : undefined, propertyType: filters.propertyType !== 'Any' ? filters.propertyType : undefined, amenities: filters.amenities.length ? filters.amenities.join(',') : undefined, sort: filters.sort }), [searchQuery, category, filters]);

  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    api.get('/listings', { params }).then(({ data }) => { if (active) setListings(Array.isArray(data) ? data : []); })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Unable to load listings. Please try again.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params]);

  useEffect(() => {
    let active = true;
    if (!user) { setSavedIds([]); return () => { active = false; }; }
    api.get('/wishlist').then(({ data }) => { if (active) setSavedIds(data.map((x) => x._id)); }).catch(() => {});
    return () => { active = false; };
  }, [user?.id]);

  const toggleWishlist = async (id) => {
    if (!user) { navigate('/auth', { state: { from: '/' } }); return; }
    try {
      const { data } = await api.put(`/wishlist/${id}`);
      setSavedIds((old) => data.saved ? [...old, id] : old.filter((x) => x !== id));
    } catch (err) { setError(err.response?.data?.message || 'Could not update wishlist'); }
  };
  const updateFilter = (key, value) => setFilters((old) => ({ ...old, [key]: value }));
  const toggleAmenity = (amenity) => updateFilter('amenities', filters.amenities.includes(amenity) ? filters.amenities.filter((x) => x !== amenity) : [...filters.amenities, amenity]);
  const resetFilters = () => setFilters({ minPrice: '', maxPrice: '', guests: 1, propertyType: 'Any', amenities: [], sort: 'recommended' });
  const exploreOriginal = (location) => { window.dispatchEvent(new CustomEvent('stay-search', { detail: location.split(',')[0] })); navigate('/'); };

  return <main className="discovery-home"><div className="discovery-container">
    <Carousel title="Airbnb Originals" subtitle="Hosted by the world's most interesting people">{originalExperiences.map((item) => <button type="button" className="experience-card experience-card-open" key={item.title} onClick={() => exploreOriginal(item.location)}><div className="experience-image-wrapper"><img src={item.image} alt={item.title} loading="lazy"/><span className="experience-badge">✦ Original</span></div><h3>{item.title}</h3><p>{item.location}</p><div className="experience-price">From {item.price} / guest <span>★ {item.rating}</span></div></button>)}</Carousel>
    <div className="results-heading"><div><h1 className="popular-main-heading">Find your next stay</h1><p className="muted">Explore homes selected for your next trip.</p></div><button className="filter-toggle" type="button" onClick={() => setShowFilters((x) => !x)}>☷ {showFilters ? 'Hide filters' : 'Filters'}</button></div>
    {showFilters && <section className="advanced-filter-panel"><div className="filter-grid"><label>Minimum price (₹)<input type="number" min="0" placeholder="No minimum" value={filters.minPrice} onChange={(e) => updateFilter('minPrice', e.target.value)}/></label><label>Maximum price (₹)<input type="number" min="0" placeholder="No maximum" value={filters.maxPrice} onChange={(e) => updateFilter('maxPrice', e.target.value)}/></label><label>Guests<select value={filters.guests} onChange={(e) => updateFilter('guests', Number(e.target.value))}>{[1,2,3,4,5,6,7,8,9,10,12,16].map((n) => <option key={n} value={n}>{n}+ guests</option>)}</select></label><label>Property type<select value={filters.propertyType} onChange={(e) => updateFilter('propertyType', e.target.value)}>{['Any','Apartment','House','Villa','Guesthouse','Hotel','Cabin'].map((x) => <option key={x}>{x}</option>)}</select></label><label>Sort by<select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label></div><div className="amenity-filter"><strong>Amenities</strong><div>{amenityOptions.map((x) => <label key={x}><input type="checkbox" checked={filters.amenities.includes(x)} onChange={() => toggleAmenity(x)}/>{x}</label>)}</div></div><button className="btn-outline" type="button" onClick={resetFilters}>Clear filters</button></section>}
    <div className="results-count">{loading ? 'Searching stays…' : `${listings.length} ${listings.length === 1 ? 'stay' : 'stays'} found`}</div>
    {error && <p className="error-message">{error}</p>}
    {loading ? <p className="loading-message">Loading stays…</p> : listings.length ? <div className="discovery-grid">{listings.map((item) => <ListingCard key={item._id} item={item} saved={savedIds.includes(item._id)} onToggle={toggleWishlist}/>)}</div> : <div className="empty-state"><h2>No stays match these filters</h2><p className="muted">Try another destination or clear some filters.</p><button className="btn-outline" onClick={resetFilters}>Clear filters</button></div>}
  </div></main>;
}
