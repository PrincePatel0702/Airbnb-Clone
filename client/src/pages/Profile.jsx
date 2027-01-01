import { useEffect, useState } from "react";
import api from "../api/axios";
export default function Profile({ onUserUpdate }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/profile/me")
      .then(({ data }) =>
        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
        }),
      )
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load profile"),
      );
  }, []);
  const save = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch("/profile/me", {
        name: form.name,
        phone: form.phone,
      });
      const old = JSON.parse(localStorage.getItem("user") || "{}");
      const next = { ...old, name: data.user.name };
      localStorage.setItem("user", JSON.stringify(next));
      onUserUpdate?.(next);
      setMessage("Profile updated successfully.");
    } catch (e) {
      setError(e.response?.data?.message || "Update failed");
    }
  };
  const changePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch("/profile/password", password);
      setMessage(data.message);
      setPassword({ currentPassword: "", newPassword: "" });
    } catch (e) {
      setError(e.response?.data?.message || "Password update failed");
    }
  };
  return (
    <main className="container page-space">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACCOUNT</p>
          <h1>Your profile</h1>
          <p className="muted">Manage your account details and password.</p>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <div className="profile-grid">
        <form className="form-card profile-card" onSubmit={save}>
          <h2>Personal details</h2>
          <div className="field">
            <label>Full name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>Email (cannot be changed here)</label>
            <input value={form.email} disabled />
          </div>
          <div className="field">
            <label>Phone number</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Optional"
            />
          </div>
          <button className="btn-primary">Save changes</button>
        </form>
        <form className="form-card profile-card" onSubmit={changePassword}>
          <h2>Change password</h2>
          <div className="field">
            <label>Current password</label>
            <input
              type="password"
              value={password.currentPassword}
              onChange={(e) =>
                setPassword({ ...password, currentPassword: e.target.value })
              }
              required
            />
          </div>
          <div className="field">
            <label>New password (minimum 8 characters)</label>
            <input
              type="password"
              minLength="8"
              value={password.newPassword}
              onChange={(e) =>
                setPassword({ ...password, newPassword: e.target.value })
              }
              required
            />
          </div>
          <button className="btn-primary">Update password</button>
        </form>
      </div>
      <p className="muted small-note">
        Identity-document verification and secure payment processing are not
        enabled in this build; do not upload identity documents here.
      </p>
    </main>
  );
}
