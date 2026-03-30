import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div
      style={{
        backgroundColor: "#1f2937",
        color: "white",
        padding: "15px 40px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {/* Logo */}
      <h3 style={{ cursor: "pointer" }} onClick={() => navigate("/")}>
        LeoCystem LMS
      </h3>

      <div style={{ display: "flex", gap: "10px" }}>
        
        {/* If not logged in */}
        {!token && (
          <button onClick={() => navigate("/app")}>
            Application Dashboard
          </button>
        )}

        {/* Admin */}
        {token && role === "ADMIN" && (
          
          <button onClick={() => navigate("/admin/dashboard")}>
            Admin Panel
          </button>
          
        )}

        {/* Student */}
        {token && role === "STUDENT" && (
          <>
            <button onClick={() => navigate("/student/dashboard")}>
              Student Dashboard
            </button>

            <button onClick={() => navigate("/app")}>
              Application Dashboard
            </button>
          </>
        )}

        {/* Logout */}
        {token && (
          <button onClick={handleLogout}>
            Logout
          </button>
        )}

      </div>
    </div>
  );
};

export default Navbar;