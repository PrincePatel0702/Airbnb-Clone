import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ListingDetail from "./pages/ListingDetail";
import Auth from "./pages/Auth";
import HostDashboard from "./pages/HostDashboard";
import GuestBookings from "./pages/GuestBookings";
import Profile from "./pages/Profile";

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    const handleOriginalSearch = (event) => setSearchQuery(String(event.detail || ""));
    window.addEventListener("stay-search", handleOriginalSearch);
    return () => window.removeEventListener("stay-search", handleOriginalSearch);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Navbar
        onSearch={setSearchQuery}
        user={user}
        onLogout={handleLogout}
        onCategory={setCategory}
      />
      <Routes>
        <Route
          path="/"
          element={<Home searchQuery={searchQuery} category={category} user={user} />}
        />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/auth" element={<Auth onAuth={setUser} />} />
        <Route
          path="/host"
          element={user?.role === "host" ? <HostDashboard /> : <Navigate to="/auth" replace state={{ from: "/host" }} />}
        />
        <Route
          path="/my-bookings"
          element={user ? <GuestBookings /> : <Navigate to="/auth" replace state={{ from: "/my-bookings" }} />}
        />
        <Route
          path="/profile"
          element={user ? <Profile onUserUpdate={setUser} /> : <Navigate to="/auth" replace state={{ from: "/profile" }} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
