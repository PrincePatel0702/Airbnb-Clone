import { useEffect, useState } from 'react';
import api from '../api/axios';
import ListingCard from '../components/ListingCard';

const CATEGORIES = ['All', 'Beach', 'Mountain', 'City', 'Villa', 'Stay'];

export default function Home({ searchQuery }) {
  const [listings, setListings] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        const params = {};
        if (searchQuery) params.location = searchQuery;
        if (category !== 'All') params.category = category;
        const { data } = await api.get('/listings', { params });
        setListings(data);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, [searchQuery, category]);

  return (
    <main className="container">
      <div className="filters">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`chip ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ padding: '2rem 0' }}>Loading stays...</p>
      ) : listings.length === 0 ? (
        <p style={{ padding: '2rem 0' }}>No listings found. Try another search.</p>
      ) : (
        <div className="grid">
          {listings.map((item) => (
            <ListingCard key={item._id} listing={item} />
          ))}
        </div>
      )}
    </main>
  );
}