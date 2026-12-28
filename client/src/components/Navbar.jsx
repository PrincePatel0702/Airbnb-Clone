import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ onSearch, user, onLogout }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo">airbnb</Link>

        <form className="search-bar" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Search destination..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {user?.role === 'host' && (
            <Link to="/host" className="btn-outline">Host Dashboard</Link>
          )}
          {user ? (
            <button onClick={onLogout} className="btn-outline">Logout ({user.name})</button>
          ) : (
            <Link to="/auth" className="btn-primary">Sign In</Link>
          )}
        </div>
      </div>
    </header>
  );
}