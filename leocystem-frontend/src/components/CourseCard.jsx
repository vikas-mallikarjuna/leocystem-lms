const CourseCard = ({ course }) => {

  const badgeStyle = {
    backgroundColor: course.status === "ACTIVE" ? "green" : "red",
    color: "white",
    padding: "4px 10px",
    borderRadius: "10px",
    fontSize: "12px"
  };

  return (
    <div
      style={{
        border: "1px solid #ddd",
        padding: "20px",
        marginBottom: "15px",
        borderRadius: "10px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
      }}
    >
      <h3>{course.courseTitle}</h3>

      <p>
        Status:
        <span style={badgeStyle}> {course.status}</span>
      </p>

      <p>
        Remaining Days: <strong>{course.remainingDays}</strong>
      </p>
    </div>
  );
};

export default CourseCard;