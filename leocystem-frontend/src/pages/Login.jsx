import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", { email, password });
      const token = response.data.token;
      const payload = JSON.parse(atob(token.split(".")[1]));
      const role = payload.role;

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      if (role === "ADMIN") {
        navigate("/admin/dashboard");
      } else if (role === "STUDENT") {
        navigate("/student/dashboard");
      }
    } catch (error) {
      if (error.response) {
        const { status, data } = error.response;
        if (status === 400 && data.fieldErrors) {
          setErrors(data.fieldErrors);
        } else {
          setGeneralError(data.message || "Invalid email or password");
        }
      } else {
        setGeneralError("Network error. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (hasError) => ({
    width: "100%", padding: "13px 16px",
    border: hasError ? "2px solid #ef4444" : "2px solid #e2e8f0",
    borderRadius: "10px", fontSize: "14px",
    outline: "none", boxSizing: "border-box",
    transition: "border-color 0.2s",
    background: "#f8fafc",
  });

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', sans-serif", padding: "20px",
    }}>
      {/* Decorative circles */}
      <div style={{ position: "fixed", top: "-80px", right: "-80px", width: "300px", height: "300px", borderRadius: "50%", background: "rgba(139,92,246,0.2)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-60px", left: "-60px", width: "250px", height: "250px", borderRadius: "50%", background: "rgba(99,102,241,0.15)", pointerEvents: "none" }} />

      {/* Login Card */}
      <div style={{
        background: "white", borderRadius: "24px",
        padding: "44px 40px", width: "100%", maxWidth: "420px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        position: "relative", zIndex: 1,
      }}>
        {/* Logo / Title */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#1e293b", letterSpacing: "0.5px" }}>
            <span style={{ color: "#6366f1" }}>Leo</span>System
          </div>
          <div style={{ fontSize: "13px", color: "#94a3b8", marginTop: "4px" }}>Learn. Grow. Succeed.</div>
        </div>

        {/* Heading */}
        <h2 style={{ textAlign: "center", color: "#1e293b", marginBottom: "24px", fontSize: "22px", fontWeight: "700" }}>
          Welcome Back 👋
        </h2>

        {/* General Error */}
        {generalError && (
          <div style={{
            color: "#b91c1c", background: "#fef2f2",
            border: "1px solid #fecaca", borderRadius: "10px",
            padding: "10px 14px", marginBottom: "18px",
            fontSize: "13px", textAlign: "center",
          }}>
            {generalError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin}>
          {/* Email */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", color: "#475569", fontSize: "13px" }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle(errors.email)}
              onFocus={(e) => !errors.email && (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => !errors.email && (e.target.style.borderColor = "#e2e8f0")}
            />
            {errors.email && <span style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.email}</span>}
          </div>

          {/* Password */}
          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", color: "#475569", fontSize: "13px" }}>
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle(errors.password)}
              onFocus={(e) => !errors.password && (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => !errors.password && (e.target.style.borderColor = "#e2e8f0")}
            />
            {errors.password && <span style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.password}</span>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "14px",
              background: loading ? "#a5b4fc" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: "white", border: "none", borderRadius: "12px",
              fontSize: "15px", fontWeight: "700", cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : "0 4px 14px rgba(99,102,241,0.4)",
              transition: "all 0.2s", marginTop: "4px",
            }}
            onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(99,102,241,0.5)"; } }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = loading ? "none" : "0 4px 14px rgba(99,102,241,0.4)"; }}
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* Register Link */}
        <div style={{ textAlign: "center", marginTop: "22px" }}>
          <span style={{ color: "#64748b", fontSize: "14px" }}>Don't have an account? </span>
          <button
            onClick={() => navigate("/register")}
            style={{
              background: "none", border: "none", color: "#6366f1",
              cursor: "pointer", fontSize: "14px", fontWeight: "600",
              textDecoration: "underline", padding: "0",
            }}
          >
            Create account
          </button>
        </div>

        {/* Demo Credentials */}
        <div style={{ marginTop: "24px", padding: "14px", background: "#f8fafc", borderRadius: "12px", textAlign: "center" }}>
          <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "6px" }}>Demo Credentials</div>
          <div style={{ fontSize: "12px", color: "#64748b" }}>
            <span style={{ fontWeight: "600" }}>Admin:</span> admin@leo.com / admin123
          </div>
          <div style={{ fontSize: "12px", color: "#64748b", marginTop: "3px" }}>
            <span style={{ fontWeight: "600" }}>Student:</span> student@leo.com / student123
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
