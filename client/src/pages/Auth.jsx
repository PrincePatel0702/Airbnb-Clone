import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Auth({ onAuth }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(location.state?.mode !== "register");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: location.state?.role || "guest" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin
        ? { email: form.email.trim(), password: form.password }
        : { ...form, name: form.name.trim(), email: form.email.trim() };
      const { data } = await api.post(endpoint, payload);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onAuth(data.user);
      const requestedPath = location.state?.from;
      const safeRequestedPath = requestedPath === "/host" && data.user.role !== "host"
        ? "/"
        : requestedPath;
      navigate(safeRequestedPath || (data.user.role === "host" ? "/host" : "/"), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <form className="form-card" onSubmit={handleSubmit}>
        <h2 style={{ marginBottom: "1rem" }}>{isLogin ? "Sign In" : "Create Account"}</h2>
        {!isLogin && (
          <>
            <div className="field">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="field">
              <label>Account Type</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="guest">Guest</option>
                <option value="host">Host</option>
              </select>
            </div>
          </>
        )}
        <div className="field">
          <label>Email</label>
          <input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" autoComplete={isLogin ? "current-password" : "new-password"} minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={submitting}>
          {submitting ? "Please wait…" : isLogin ? "Login" : "Register"}
        </button>
        {error && <p className="error" role="alert">{error}</p>}
        <p style={{ marginTop: "1rem", fontSize: "0.88rem", cursor: "pointer", color: "#ff385c" }} onClick={() => { setIsLogin((value) => !value); setError(""); }}>
          {isLogin ? "Need an account? Register" : "Already have an account? Sign In"}
        </p>
      </form>
    </div>
  );
}
