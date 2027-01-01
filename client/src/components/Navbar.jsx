import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
export default function Navbar({ onSearch, user, onLogout }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.(query);
    navigate("/");
  };
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo">
          AIR<span>bnb</span>
        </Link>
        <form className="search-bar" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Search destination…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
        <nav className="nav-links">
          {user ? (
            <>
              <Link
                to={user.role === "host" ? "/host" : "/my-bookings"}
                className="nav-link"
              >
                {user.role === "host" ? "Host dashboard" : "My trips"}
              </Link>
              <Link to="/profile" className="nav-link">
                Profile
              </Link>
              <button onClick={onLogout} className="btn-outline">
                Logout
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn-primary">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
