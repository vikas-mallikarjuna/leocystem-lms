import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/studentApi";
import api from "../api/axiosConfig";
import Workshops from "./Workshops";
import LearningCourseCard from "../components/LearningCourseCard";

const ApplicationDashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [courseProgress, setCourseProgress] = useState({}); // { courseId: { totalLessons, completedLessons, percentComplete } }
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [activeTab, setActiveTab] = useState("courses");
  const [enrolledWorkshopIds, setEnrolledWorkshopIds] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const fetchEnrolled = async () => {
      try {
        const res = await API.get("/student/enrolled-courses");
        const ids = res.data.map((id) => Number(id));
        setEnrolledCourseIds(ids);
        const wRes = await API.get("/workshops/enrolled");
        const wIds = wRes.data.map((e) => Number(e.workshop?.id));
        setEnrolledWorkshopIds(wIds);
      } catch (error) {
        console.error(error);
      }
    };
    fetchEnrolled();
  }, []);

  // Fetch course details + progress for enrolled courses
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || enrolledCourseIds.length === 0) return;

    const fetchProgress = async () => {
      setLoadingProgress(true);
      try {
        // Fetch all courses to get enrolled course details
        const coursesRes = await API.get(`/courses?page=0&size=100`);
        const allCourses = coursesRes.data.content || [];

        // Fetch progress for each enrolled course
        const progressMap = {};
        await Promise.all(
          enrolledCourseIds.map(async (courseId) => {
            try {
              const progRes = await api.get(`/api/student/course-progress/${courseId}`);
              progressMap[courseId] = {
                totalLessons: progRes.data.totalLessons,
                completedLessons: progRes.data.completedLessons,
                percentComplete: progRes.data.percentComplete,
              };
            } catch {
              progressMap[courseId] = { totalLessons: 0, completedLessons: 0, percentComplete: 0 };
            }
          })
        );

        setCourses(allCourses);
        setCourseProgress(progressMap);
      } catch (error) {
        console.error("Error loading course progress", error);
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchProgress();
  }, [enrolledCourseIds]);

  useEffect(() => {
    if (activeTab !== "courses") return;
    const loadCourses = async () => {
      try {
        const response = await API.get(`/courses?page=${page}&size=6`);
        setCourses(response.data.content);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error("Error loading courses", error);
      }
    };
    loadCourses();
  }, [page, activeTab]);

  const handleEnroll = async (courseId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      navigate("/login");
      return;
    }
    const confirmPayment = window.confirm("Course fee ₹499. Continue to payment?");
    if (!confirmPayment) return;
    try {
      await API.post(`/student/payment/${courseId}`);
      alert("Payment successful! Course enrolled.");
      setEnrolledCourseIds([...enrolledCourseIds, courseId]);
    } catch (error) {
      alert(error.response?.data?.message || "Enrollment failed");
    }
  };

  const handleContinue = (courseId) => {
    navigate(`/student/course/${courseId}`);
  };

  // Derive student name from token
  const studentName = (() => {
    const token = localStorage.getItem("token");
    if (!token) return "Learner";
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.sub?.split("@")[0] || "Learner";
    } catch {
      return "Learner";
    }
  })();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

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

  const enrolledCoursesData = courses.filter((c) => enrolledCourseIds.includes(Number(c.id)));

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* ── Top Header ── */}
      <header style={{
        background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
        padding: "16px 40px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "22px", fontWeight: "700", color: "white" }}>
            <span style={{ color: "#a78bfa" }}>Leo</span>System
          </span>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "13px", marginLeft: "8px" }}>Learn. Grow. Succeed.</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {localStorage.getItem("token") ? (
            <>
              <span style={{ color: "rgba(255,255,255,0.85)", fontSize: "14px" }}>👤 {studentName}</span>
              <button
                onClick={handleLogout}
                style={{
                  padding: "7px 16px",
                  background: "rgba(255,255,255,0.1)",
                  color: "white",
                  border: "1px solid rgba(255,255,255,0.25)",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "500",
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("/login")}
              style={{
                padding: "7px 16px",
                background: "rgba(255,255,255,0.1)",
                color: "white",
                border: "1px solid rgba(255,255,255,0.25)",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "500",
              }}
            >
              Login
            </button>
          )}
        </div>
      </header>

      {/* ── Main Content ── */}
      <main style={{ padding: "36px 40px", maxWidth: "1300px", margin: "0 auto" }}>

        {/* Welcome Section */}
        <div style={{ marginBottom: "36px" }}>
          <h1 style={{ color: "#1e293b", fontSize: "28px", marginBottom: "6px" }}>
            Welcome back, <span style={{ color: "#6366f1" }}>{studentName}</span>! 👋
          </h1>
          <p style={{ color: "#64748b", fontSize: "15px" }}>Discover and enroll in courses to boost your skills.</p>
        </div>

        {/* Tab Buttons */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "28px" }}>
          <button
            onClick={() => setActiveTab("courses")}
            style={{
              padding: "8px 20px",
              background: activeTab === "courses" ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "#e2e8f0",
              color: activeTab === "courses" ? "white" : "#64748b",
              border: "none", borderRadius: "8px",
              cursor: "pointer", fontWeight: "600", fontSize: "13px",
            }}
          >
            📚 Courses
          </button>
          <button
            onClick={() => setActiveTab("workshops")}
            style={{
              padding: "8px 20px",
              background: activeTab === "workshops" ? "linear-gradient(135deg, #10b981, #059669)" : "#e2e8f0",
              color: activeTab === "workshops" ? "white" : "#64748b",
              border: "none", borderRadius: "8px",
              cursor: "pointer", fontWeight: "600", fontSize: "13px",
            }}
          >
            🎓 Workshops
          </button>
        </div>

        {activeTab === "courses" && (
          <>

            {/* Continue Learning — enrolled courses with progress */}
            {enrolledCoursesData.length > 0 && (
              <div style={{ marginBottom: "40px" }}>
                <h2 style={{ color: "#1e293b", marginBottom: "16px", fontSize: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
                  📖 Continue Learning
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
                  {enrolledCoursesData.map((course) => (
                    <LearningCourseCard
                      key={course.id}
                      course={course}
                      progress={courseProgress[Number(course.id)] || null}
                      onContinue={handleContinue}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* All Courses marketplace */}
            <h2 style={{ color: "#1e293b", marginBottom: "16px", fontSize: "20px" }}>🌟 Available Courses</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px", marginBottom: "28px" }}>
              {courses
                .filter((c) => !enrolledCourseIds.includes(Number(c.id)))
                .map((course) => (
                  <div key={course.id} style={{
                    background: "white", borderRadius: "14px", padding: "20px",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.07)", border: "1px solid #f1f5f9",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    cursor: "pointer",
                    onMouseEnter: (e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(0,0,0,0.13)"; },
                    onMouseLeave: (e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.07)"; },
                  }}>
                    <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", borderRadius: "10px", height: "8px", marginBottom: "16px" }} />
                    <h3 style={{ color: "#1e293b", marginBottom: "8px", fontSize: "16px" }}>{course.title}</h3>
                    <p style={{ color: "#64748b", fontSize: "13px", minHeight: "36px", marginBottom: "12px" }}>
                      {course.description?.substring(0, 70)}{course.description?.length > 70 ? "..." : ""}
                    </p>
                    <span style={{ display: "inline-block", background: "#e0e7ff", color: "#4338ca", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500", marginBottom: "12px" }}>
                      {course.category}
                    </span>
                    {enrolledCourseIds.includes(Number(course.id)) ? (
                      <button disabled style={{ display: "block", width: "100%", padding: "8px", background: "#9e9e9e", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "13px", cursor: "default" }}>
                        ✓ Enrolled
                      </button>
                    ) : isAdmin ? (
                      <button
                        onClick={() => navigate(`/student/course/${course.id}`)}
                        style={{ display: "block", width: "100%", padding: "8px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>
                        ✓ Admin Access
                      </button>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEnroll(course.id); }}
                        style={{ display: "block", width: "100%", padding: "8px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>
                        Enroll Now
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </>
        )}

        {activeTab === "workshops" && (
          <Workshops enrolledWorkshopIds={enrolledWorkshopIds} setEnrolledWorkshopIds={setEnrolledWorkshopIds} isAdmin={isAdmin} />
        )}

        {/* Pagination */}
        {activeTab === "courses" && totalPages > 1 && (
          <div style={{ textAlign: "center", display: "flex", justifyContent: "center", alignItems: "center", gap: "14px", marginTop: "8px" }}>
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              style={{ padding: "8px 20px", background: page === 0 ? "#e2e8f0" : "linear-gradient(135deg, #6366f1, #8b5cf6)", color: page === 0 ? "#94a3b8" : "white", border: "none", borderRadius: "8px", cursor: page === 0 ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "13px" }}>
              ← Prev
            </button>
            <span style={{ color: "#64748b", fontSize: "14px" }}>Page {page + 1} of {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              style={{ padding: "8px 20px", background: page >= totalPages - 1 ? "#e2e8f0" : "linear-gradient(135deg, #6366f1, #8b5cf6)", color: page >= totalPages - 1 ? "#94a3b8" : "white", border: "none", borderRadius: "8px", cursor: page >= totalPages - 1 ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "13px" }}>
              Next →
            </button>
          </div>
        )}

      </main>
    </div>
  );
};

export default ApplicationDashboard;
