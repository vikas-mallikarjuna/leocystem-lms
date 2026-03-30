const WorkshopCard = ({ workshop, isEnrolled, isAdmin, onEnroll, onWatch }) => {
  return (
    <div style={{
      background: "white",
      borderRadius: "14px",
      padding: "20px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
      border: "1px solid #f1f5f9",
      borderTop: "4px solid #10b981",
      transition: "transform 0.2s, box-shadow 0.2s",
    }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(0,0,0,0.13)"; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.07)"; }}
    >
      <div style={{ background: "linear-gradient(135deg, #10b981, #059669)", borderRadius: "8px", height: "8px", marginBottom: "16px" }} />

      <h3 style={{ color: "#1e293b", marginBottom: "8px", fontSize: "16px" }}>{workshop.title}</h3>

      <div style={{ marginBottom: "12px" }}>
        <span style={{
          display: "inline-block",
          background: "#dcfce7",
          color: "#15803d",
          padding: "3px 10px",
          borderRadius: "20px",
          fontSize: "14px",
          fontWeight: "700",
        }}>
          ₹{workshop.price || 99}
        </span>
      </div>

      {isEnrolled ? (
        <button
          onClick={() => onWatch(workshop)}
          style={{
            display: "block", width: "100%", padding: "8px",
            background: "linear-gradient(135deg, #10b981, #059669)",
            color: "white", border: "none", borderRadius: "8px",
            cursor: "pointer", fontWeight: "600", fontSize: "13px",
          }}
        >
          {isAdmin ? "▶ Admin Access" : "▶ Watch Workshop"}
        </button>
      ) : (
        <button
          onClick={() => onEnroll(workshop.id)}
          style={{
            display: "block", width: "100%", padding: "8px",
            background: "linear-gradient(135deg, #10b981, #059669)",
            color: "white", border: "none", borderRadius: "8px",
            cursor: "pointer", fontWeight: "600", fontSize: "13px",
          }}
        >
          Enroll Now
        </button>
      )}
    </div>
  );
};

export default WorkshopCard;
