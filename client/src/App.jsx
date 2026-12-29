import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ListingDetail from './pages/ListingDetail';
import Auth from './pages/Auth';
import HostDashboard from './pages/HostDashboard';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Navbar onSearch={setSearchQuery} user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home searchQuery={searchQuery} />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/auth" element={<Auth onAuth={setUser} />} />
        <Route path="/host" element={<HostDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}