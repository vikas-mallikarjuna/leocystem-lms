const RecommendationCard = ({ course, isEnrolled, isAdmin, onEnroll }) => {

  const handleClick = () => {
    if (!isEnrolled && !isAdmin && onEnroll) {
      onEnroll(course.id || course.courseId);
    }
  };

  return (
    <div style={{
      background: "white", borderRadius: "14px", padding: "20px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)", border: "1px solid #f1f5f9",
      transition: "transform 0.2s, box-shadow 0.2s",
      display: "flex", flexDirection: "column", gap: "12px",
    }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.07)"; }}
    >
      <div style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", borderRadius: "8px", height: "6px", marginBottom: "4px" }} />
      <h4 style={{ color: "#1e293b", marginBottom: "4px", fontSize: "15px" }}>{course.courseTitle || course.title}</h4>
      <p style={{ color: "#64748b", fontSize: "13px", flex: 1 }}>
        {course.description || ""}
      </p>
      {course.category && (
        <span style={{ display: "inline-block", background: "#fef3c7", color: "#b45309", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500", alignSelf: "flex-start" }}>
          {course.category}
        </span>
      )}
      <button
        onClick={handleClick}
        disabled={isEnrolled || isAdmin}
        style={{
          padding: "8px",
          background: isEnrolled || isAdmin ? "#9e9e9e" : "linear-gradient(135deg, #10b981, #059669)",
          color: "white", border: "none", borderRadius: "8px",
          cursor: isEnrolled || isAdmin ? "not-allowed" : "pointer",
          fontWeight: "600", fontSize: "13px", marginTop: "4px",
        }}
      >
        {isAdmin ? "✓ Admin Access" : isEnrolled ? "✓ Enrolled" : "Enroll Now"}
      </button>
    </div>
  );
};

export default RecommendationCard;
