import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/studentApi";

const CourseDetails = () => {

  const { id } = useParams();
  console.log("Course ID:", id);

  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  // Helper to convert YouTube URL to embed format
  const getEmbedUrl = (url) => {
    if (!url) return null;
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId[1]}`;
    }
    return url;
  };

  useEffect(() => {

    const fetchCourse = async () => {
      try {
        const res = await API.get(`/courses/${id}`);
        setCourse(res.data);
      } catch (error) {
        console.error("Error loading course", error);
      }
    };

    const fetchEnrolled = async () => {
      try {
        const res = await API.get("/student/enrolled-courses");
        setEnrolledCourses(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchCourse();
    fetchEnrolled();

  }, [id]);

  // Derive user role from token
  const userRole = (() => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.role || null;
    } catch {
      return null;
    }
  })();

  const isAdmin = userRole === "ADMIN";
  const isEnrolled = enrolledCourses.includes(Number(id)) || isAdmin;

  if (!course) return <p style={{ padding: "40px" }}>Loading course...</p>;

  const embedUrl = getEmbedUrl(course.videoUrl);

  return (
    <div style={{ padding: "40px", maxWidth: "900px", margin: "auto" }}>

      {/* Course Title */}
      <h1 style={{ marginBottom: "10px" }}>{course.title}</h1>

      {/* Category Badge */}
      <span
        style={{
          backgroundColor: "#eef2ff",
          color: "#3730a3",
          padding: "5px 12px",
          borderRadius: "6px",
          fontSize: "13px"
        }}
      >
        {course.category}
      </span>

      {/* Description */}
      <p style={{ marginTop: "25px", lineHeight: "1.6", color: "#444" }}>
        {course.description}
      </p>

      {/* Video Player */}
      {embedUrl && (
        <div style={{ marginTop: "30px" }}>
          <iframe
            width="100%"
            height="400"
            src={embedUrl}
            title="Course Video"
            allowFullScreen
            style={{ borderRadius: "8px" }}
          />
        </div>
      )}

      {/* Notes */}
      {course.notes && (
        <div style={{ marginTop: "30px", padding: "20px", backgroundColor: "#f9fafb", borderRadius: "8px" }}>
          <h3 style={{ marginBottom: "10px" }}>Notes</h3>
          <p style={{ lineHeight: "1.6", whiteSpace: "pre-wrap" }}>{course.notes}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ marginTop: "30px" }}>

        {isEnrolled && !isAdmin && (
          <>
            <button
              style={{
                padding: "12px 20px",
                backgroundColor: "#9ca3af",
                color: "white",
                border: "none",
                borderRadius: "6px",
                marginRight: "10px"
              }}
              disabled
            >
              ✓ Enrolled
            </button>

            <button
              style={{
                padding: "12px 20px",
                backgroundColor: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer"
              }}
              onClick={() => navigate(`/student/course/${id}`)}
            >
              Access Course
            </button>
          </>
        )}

        {isEnrolled && isAdmin && (
          <>
            <button
              style={{
                padding: "12px 20px",
                backgroundColor: "#9ca3af",
                color: "white",
                border: "none",
                borderRadius: "6px",
                marginRight: "10px"
              }}
              disabled
            >
              ✓ Admin Access
            </button>

            <button
              style={{
                padding: "12px 20px",
                backgroundColor: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer"
              }}
              onClick={() => navigate(`/student/course/${id}`)}
            >
              Open Course
            </button>
          </>
        )}

        {!isEnrolled && isAdmin && (
          <button
            style={{
              padding: "12px 20px",
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer"
            }}
            onClick={() => navigate(`/student/course/${id}`)}
          >
            Open Course
          </button>
        )}

        {!isEnrolled && !isAdmin && (
          <button
            style={{
              padding: "12px 20px",
              backgroundColor: "#16a34a",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer"
            }}
            onClick={() => navigate("/app")}
          >
            Enroll from Marketplace
          </button>
        )}

      </div>

    </div>
  );
};

export default CourseDetails;