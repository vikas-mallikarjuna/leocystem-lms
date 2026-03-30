import { useState } from "react";
import api from "../api/axiosConfig";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    fullName: "",
    email: "",
    password: "",
    background: ""
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError("");
    setLoading(true);

    try {
      await api.post("/api/auth/signup", user);
      alert("Registration successful!");
      navigate("/login");
    } catch (error) {
      if (error.response) {
        const { status, data } = error.response;
        if (status === 400 && data.fieldErrors) {
          setErrors(data.fieldErrors);
        } else if (status === 409) {
          setGeneralError(data.message || "Email already registered");
        } else {
          setGeneralError(data.message || "Registration failed. Please try again.");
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
      <div style={{ position: "fixed", top: "-80px", left: "-80px", width: "280px", height: "280px", borderRadius: "50%", background: "rgba(99,102,241,0.15)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-60px", right: "-60px", width: "260px", height: "260px", borderRadius: "50%", background: "rgba(139,92,246,0.2)", pointerEvents: "none" }} />

      {/* Register Card */}
      <div style={{
        background: "white", borderRadius: "24px",
        padding: "44px 40px", width: "100%", maxWidth: "440px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        position: "relative", zIndex: 1,
      }}>
        {/* Logo / Title */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "26px", fontWeight: "700", color: "#1e293b", letterSpacing: "0.5px" }}>
            <span style={{ color: "#6366f1" }}>Leo</span>System
          </div>
        </div>

        {/* Heading */}
        <h2 style={{ textAlign: "center", color: "#1e293b", marginBottom: "8px", fontSize: "22px", fontWeight: "700" }}>
          Create Account
        </h2>
        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "14px", marginBottom: "28px" }}>
          Join LeoCystem and start learning
        </p>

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
        <form onSubmit={handleRegister}>

          {/* Full Name */}
          <div style={{ marginBottom: "14px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", color: "#475569", fontSize: "13px" }}>
              Full Name
            </label>
            <input
              name="fullName"
              placeholder="John Doe"
              value={user.fullName}
              onChange={handleChange}
              style={inputStyle(errors.fullName)}
              onFocus={(e) => !errors.fullName && (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => !errors.fullName && (e.target.style.borderColor = "#e2e8f0")}
            />
            {errors.fullName && <span style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.fullName}</span>}
          </div>

          {/* Email */}
          <div style={{ marginBottom: "14px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", color: "#475569", fontSize: "13px" }}>
              Email Address
            </label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              value={user.email}
              onChange={handleChange}
              style={inputStyle(errors.email)}
              onFocus={(e) => !errors.email && (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => !errors.email && (e.target.style.borderColor = "#e2e8f0")}
            />
            {errors.email && <span style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.email}</span>}
          </div>

          {/* Password */}
          <div style={{ marginBottom: "14px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", color: "#475569", fontSize: "13px" }}>
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="Min 6 characters"
              value={user.password}
              onChange={handleChange}
              style={inputStyle(errors.password)}
              onFocus={(e) => !errors.password && (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => !errors.password && (e.target.style.borderColor = "#e2e8f0")}
            />
            {errors.password && <span style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.password}</span>}
          </div>

          {/* Background */}
          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", color: "#475569", fontSize: "13px" }}>
              Education Background
            </label>
            <select
              name="background"
              value={user.background}
              onChange={handleChange}
              style={{ ...inputStyle(errors.background), cursor: "pointer" }}
              onFocus={(e) => !errors.background && (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => !errors.background && (e.target.style.borderColor = "#e2e8f0")}
            >
              <option value="">Select Background</option>
              <option value="BCA">BCA</option>
              <option value="BCom">BCom</option>
              <option value="BA">BA</option>
              <option value="BSc">BSc</option>
            </select>
            {errors.background && <span style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.background}</span>}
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
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(99,102,241,0.5)"; } }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = loading ? "none" : "0 4px 14px rgba(99,102,241,0.4)"; }}
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        {/* Login Link */}
        <div style={{ textAlign: "center", marginTop: "22px" }}>
          <span style={{ color: "#64748b", fontSize: "14px" }}>Already have an account? </span>
          <button
            onClick={() => navigate("/login")}
            style={{
              background: "none", border: "none", color: "#6366f1",
              cursor: "pointer", fontSize: "14px", fontWeight: "600",
              textDecoration: "underline", padding: "0",
            }}
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
