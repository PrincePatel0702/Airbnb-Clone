import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ onSearch, user, onLogout, onCategory }) {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [guests, setGuests] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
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

  const chooseCategory = (name) => {
    setActiveTab(name);
    onCategory?.(name);
    navigate("/");
  };

  return (
    <header className="airbnb-header">
      <div className="top-navigation">
        <Link to="/" className="airbnb-logo" onClick={() => chooseCategory("All")}>
          <span className="logo-symbol">⌂</span> airbnb
        </Link>

        <nav className="category-navigation">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              type="button"
              className={`category-tab ${activeTab === tab.name ? "selected" : ""}`}
              onClick={() => chooseCategory(tab.name)}
            >
              <span className="category-icon">{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>

        <div className="nav-account">
          {user?.role === "host" ? (
            <Link to="/host" className="host-link">Host dashboard</Link>
          ) : (
            <Link to="/auth" state={{ mode: "register", role: "host" }} className="host-link">Become a host</Link>
          )}
          <div className="menu-wrapper">
            <button
              type="button"
              className="menu-button"
              aria-expanded={menuOpen}
              aria-label="Open account menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              ☰ {user?.name ? ` ${user.name.split(" ")[0]}` : ""}
            </button>
            {menuOpen && (
              <div className="account-dropdown">
                {user ? (
                  <>
                    <div className="account-dropdown-heading">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                      <small>{user.role === "host" ? "Host account" : "Guest account"}</small>
                    </div>
                    <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
                    <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlists</Link>
                    {user.role === "host" ? (
                      <Link to="/host" onClick={() => setMenuOpen(false)}>Host dashboard</Link>
                    ) : (
                      <Link to="/my-bookings" onClick={() => setMenuOpen(false)}>My bookings</Link>
                    )}
                    <button type="button" onClick={() => { setMenuOpen(false); onLogout?.(); navigate("/"); }}>Log out</button>
                  </>
                ) : (
                  <>
                    <Link to="/auth" onClick={() => setMenuOpen(false)}>Log in</Link>
                    <Link to="/auth" state={{ mode: "register" }} onClick={() => setMenuOpen(false)}>Sign up</Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="search-area">
        <form className="discovery-search" onSubmit={handleSearch}>
          <div className="search-field where-field">
            <label>Where</label>
            <input
              type="text"
              placeholder="Search by city, property or landmark"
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
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? "guest" : "guests"}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="search-submit" aria-label="Search stays"><span>⌕</span></button>
        </form>
      </div>
    </header>
  );
}
