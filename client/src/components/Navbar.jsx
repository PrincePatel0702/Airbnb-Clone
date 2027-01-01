
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ onSearch, user, onLogout }) {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [guests, setGuests] = useState(1);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch?.(query.trim());
    navigate("/");
  };

  const tabs = [
    { name: "All", icon: "🌍" },
    { name: "Homes", icon: "🏡" },
    { name: "Experiences", icon: "🎈" },
    { name: "Services", icon: "🛎️" },
  ];

  return (
    <header className="airbnb-header">
      <div className="top-navigation">
        <Link to="/" className="airbnb-logo">
          <span className="logo-symbol">⌂</span>
          airbnb
        </Link>

        <nav className="category-navigation">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              className={`category-tab ${
                activeTab === tab.name ? "selected" : ""
              }`}
              onClick={() => setActiveTab(tab.name)}
            >
              <span className="category-icon">{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>

        <div className="nav-account">
          <Link to="/host" className="host-link">
            Become a host
          </Link>

          <Link to={user ? "/profile" : "/auth"} className="profile-button">
            ♙
          </Link>

          <div className="menu-wrapper">
            <button
              className="menu-button"
              onClick={() => {
                if (user) {
                  onLogout?.();
                } else {
                  navigate("/auth");
                }
              }}
              title={user ? "Logout" : "Sign in"}
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      <div className="search-area">
        <form className="discovery-search" onSubmit={handleSearch}>
          <div className="search-field where-field">
            <label>Where</label>
            <input
              type="text"
              placeholder="Search by city or landmark"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="search-field">
            <label>When</label>
            <span>Add dates</span>
          </div>

          <div className="search-field who-field">
            <label>Who</label>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="search-submit">
            <span>⌕</span>
          </button>
        </form>
      </div>
    </header>
  );
}
