import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ListingDetail from "./pages/ListingDetail";
import Auth from "./pages/Auth";
import HostDashboard from "./pages/HostDashboard";
import GuestBookings from "./pages/GuestBookings";
import Profile from "./pages/Profile";

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };
  return (
    <BrowserRouter>
      <Navbar onSearch={setSearchQuery} user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home searchQuery={searchQuery} />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/auth" element={<Auth onAuth={setUser} />} />
        <Route
          path="/host"
          element={
            user?.role === "host" ? (
              <HostDashboard />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/my-bookings"
          element={user ? <GuestBookings /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/profile"
          element={
            user ? (
              <Profile onUserUpdate={setUser} />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
