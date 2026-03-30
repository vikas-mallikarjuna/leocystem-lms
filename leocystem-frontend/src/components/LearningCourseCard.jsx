const LearningCourseCard = ({ course, progress, onContinue, isAdmin }) => {
  // progress: { totalLessons, completedLessons, percentComplete }
  const hasProgress = progress && progress.totalLessons > 0;
  const percent = hasProgress ? progress.percentComplete : 0;

  // Gradient thumbnails by category
  const gradients = {
    "Programming": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    "Business": "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
    "Design": "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    "Marketing": "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    "Science": "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    "default": "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
  };
  const bg = gradients[course.category] || gradients.default;

  return (
    <div
      style={{
        background: "white",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
        border: "1px solid #f1f5f9",
        transition: "transform 0.2s, box-shadow 0.2s",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 10px 28px rgba(0,0,0,0.14)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)";
      }}
    >
      {/* Thumbnail */}
      <div
        style={{
          background: bg,
          height: "120px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <span style={{ fontSize: "40px", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))" }}>
            {course.category === "Programming" ? "💻" :
             course.category === "Business" ? "💼" :
             course.category === "Design" ? "🎨" :
             course.category === "Marketing" ? "📢" :
             course.category === "Science" ? "🔬" : "📚"}
          </span>
        )}
        {/* Category badge */}
        {course.category && (
          <span
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              background: "rgba(0,0,0,0.45)",
              color: "white",
              padding: "3px 10px",
              borderRadius: "20px",
              fontSize: "11px",
              fontWeight: "600",
              backdropFilter: "blur(4px)",
            }}
          >
            {course.category}
          </span>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: "16px" }}>
        <h3
          style={{
            color: "#1e293b",
            fontSize: "15px",
            fontWeight: "700",
            marginBottom: "8px",
            lineHeight: "1.3",
          }}
        >
          {course.title}
        </h3>

        {/* Progress section */}
        {hasProgress && (
          <div style={{ marginBottom: "12px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "12px",
                color: "#64748b",
                marginBottom: "6px",
              }}
            >
              <span>
                {progress.completedLessons}/{progress.totalLessons} lessons
              </span>
              <span style={{ fontWeight: "600", color: "#10b981" }}>
                {percent}%
              </span>
            </div>
            <div
              style={{
                width: "100%",
                background: "#e2e8f0",
                borderRadius: "999px",
                height: "6px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${percent}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #10b981, #059669)",
                  borderRadius: "999px",
                  transition: "width 0.5s ease",
                }}
              />
            </div>
          </div>
        )}

        <button
          onClick={() => onContinue(course.id || course.courseId)}
          style={{
            width: "100%",
            padding: "9px",
            background:
              percent === 100
                ? "linear-gradient(135deg, #f59e0b, #d97706)"
                : "linear-gradient(135deg, #10b981, #059669)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "13px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            transition: "opacity 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.88")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          {percent === 100 ? "✅ Completed" : percent > 0 ? "Continue Learning →" : isAdmin ? "Open Course →" : "Start Course →"}
        </button>
      </div>
    </div>
  );
};

export default LearningCourseCard;
