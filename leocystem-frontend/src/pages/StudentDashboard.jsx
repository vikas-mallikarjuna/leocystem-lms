import { useEffect, useState } from "react";
import api from "../api/axiosConfig";
import { getRecommendations, enrollCourse } from "../api/studentApi";
import Spinner from "../components/Spinner";
import RecommendationCard from "../components/RecommendationCard";

const StudentDashboard = () => {
  // ─── State ────────────────────────────────────────────────────────────────
  const [activeView, setActiveView] = useState("dashboard");
  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [error, setError] = useState("");
  const [studentName, setStudentName] = useState("Student");
  const [certCourse, setCertCourse] = useState(null); // { courseTitle, completedDate }
  const [courseProgress, setCourseProgress] = useState({}); // { courseId: { totalLessons, completedLessons, percentComplete } }

  // ─── Nav items ───────────────────────────────────────────────────────────
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: "📊" },
    { key: "enrolled", label: "Enrolled Courses", icon: "📚" },
    { key: "finished", label: "Finished Courses", icon: "✅" },
    { key: "recommendations", label: "Recommendations", icon: "💡" },
    { key: "certificates", label: "Certificates", icon: "🎓" },
    { key: "logout", label: "Logout", icon: "🚪" },
  ];

  // ─── Load dashboard data ──────────────────────────────────────────────────
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get("/api/student/dashboard");
        setCourses(response.data);
        // Try extract name from token or response
        const token = localStorage.getItem("token");
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            setStudentName(payload.sub?.split("@")[0] || "Student");
          } catch { /* ignore */ }
        }
      } catch (err) {
        setError("Failed to load dashboard");
      } finally {
        setLoadingDashboard(false);
      }
    };
    loadDashboard();
  }, []);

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

  useEffect(() => {
    const loadData = async () => {
      try {
        const [recRes, enrolledRes] = await Promise.all([
          getRecommendations(),
          api.get("/api/student/enrolled-courses"),
        ]);
        setRecommendations(recRes.data);
        setEnrolledCourseIds(enrolledRes.data.map((id) => Number(id)));
      } catch {
        setRecommendations([]);
      }
    };
    loadData();
  }, []);

  // ─── Fetch actual lesson completion progress ──────────────────────────────
  useEffect(() => {
    if (enrolledCourseIds.length === 0) return;

    const fetchAllProgress = async () => {
      const progressMap = {};
      await Promise.all(
        enrolledCourseIds.map(async (courseId) => {
          try {
            const res = await api.get(`/api/student/course-progress/${courseId}`);
            progressMap[courseId] = {
              totalLessons: res.data.totalLessons,
              completedLessons: res.data.completedLessons,
              percentComplete: res.data.percentComplete,
            };
          } catch {
            progressMap[courseId] = { totalLessons: 0, completedLessons: 0, percentComplete: 0 };
          }
        })
      );
      setCourseProgress(progressMap);
    };
    fetchAllProgress();
  }, [enrolledCourseIds]);

  // ─── Computed: courses with actual 100% lesson completion ─────────────────
  const isCourseCompleted = (courseId) => {
    const progress = courseProgress[courseId];
    return progress && progress.totalLessons > 0 && progress.percentComplete === 100;
  };

  const completedCourses = courses.filter((c) => {
    const id = c.courseId || c.id;
    return isCourseCompleted(id);
  });

  const activeCourses = courses.filter((c) => {
    const id = c.courseId || c.id;
    return !isCourseCompleted(id);
  });

  // ─── Logout ──────────────────────────────────────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  const handleEnroll = async (courseId) => {
    try {
      await enrollCourse(courseId);
      const updatedIds = [...enrolledCourseIds, Number(courseId)];
      setEnrolledCourseIds(updatedIds);
      const updated = courses.map((c) => {
        const id = c.id || c.courseId;
        return id === courseId ? { ...c, _enrolled: true } : c;
      });
      setCourses(updated);
      alert("Enrolled successfully!");
      setActiveView("dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Enrollment failed");
    }
  };

  // ─── Shared styles ────────────────────────────────────────────────────────
  const btnPrimary = {
    padding: "8px 20px",
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  };

  const cardBase = {
    background: "white",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
    border: "1px solid #f1f5f9",
  };

  // ─── Render: Dashboard ────────────────────────────────────────────────────
  const renderDashboard = () => (
    <div>
      <h2 style={{ color: "#1e293b", marginBottom: "20px" }}>
        Welcome back, <span style={{ color: "#10b981" }}>{studentName}</span>! 👋
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", marginBottom: "32px" }}>
        {[
          { label: "Total Enrollments", value: courses.length, icon: "📚", color: "#6366f1", bg: "#eef2ff" },
          { label: "Active Courses", value: activeCourses.length, icon: "🎯", color: "#10b981", bg: "#ecfdf5" },
          { label: "Completed", value: completedCourses.length, icon: "✅", color: "#f59e0b", bg: "#fffbeb" },
        ].map((stat) => (
          <div key={stat.label} style={{ ...cardBase, background: stat.bg, borderColor: stat.color + "30" }}>
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>{stat.icon}</div>
            <div style={{ fontSize: "28px", fontWeight: "700", color: stat.color }}>{stat.value}</div>
            <div style={{ color: "#64748b", fontSize: "13px", marginTop: "4px" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <h3 style={{ color: "#1e293b", marginBottom: "14px" }}>Continue Learning</h3>
      {activeCourses.length === 0 ? (
        <p style={{ color: "#94a3b8" }}>No active courses. Browse recommendations!</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" }}>
          {activeCourses.slice(0, 3).map((course) => (
            <div key={course.id || course.courseId} style={{ ...cardBase, borderTop: "4px solid #10b981" }}>
              <h4 style={{ color: "#1e293b", marginBottom: "8px" }}>{course.courseTitle}</h4>
              <p style={{ color: "#64748b", fontSize: "13px", marginBottom: "10px" }}>
                Remaining: <strong style={{ color: "#f59e0b" }}>{course.remainingDays} days</strong></p>
              <span style={{ display: "inline-block", background: "#dcfce7", color: "#15803d", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500", marginBottom: "10px" }}>
                Active
              </span>
              <br />
              <button onClick={() => window.location.href = `/student/course/${course.courseId || course.id}`} style={btnPrimary}>
                Continue →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ─── Render: Enrolled Courses ────────────────────────────────────────────
  const renderEnrolled = () => (
    <div>
      <h2 style={{ color: "#1e293b", marginBottom: "20px" }}>Enrolled Courses</h2>
      {loadingDashboard ? <Spinner /> : activeCourses.length === 0 ? (
        <p style={{ color: "#94a3b8" }}>No enrolled courses.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
          {activeCourses.map((course) => (
            <div key={course.id || course.courseId} style={{
              ...cardBase, transition: "transform 0.2s, box-shadow 0.2s",
              onMouseEnter: (e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; },
              onMouseLeave: (e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.07)"; },
            }}>
              <div style={{ background: "linear-gradient(135deg, #10b981, #059669)", borderRadius: "8px", height: "6px", marginBottom: "14px" }} />
              <h4 style={{ color: "#1e293b", marginBottom: "6px" }}>{course.courseTitle}</h4>
              <p style={{ color: "#64748b", fontSize: "13px", marginBottom: "10px" }}>
                ⏳ {course.remainingDays} days remaining
              </p>
              <span style={{ display: "inline-block", background: "#dcfce7", color: "#15803d", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500", marginBottom: "12px" }}>
                Active
              </span>
              <br />
              <button onClick={() => window.location.href = `/student/course/${course.courseId || course.id}`} style={btnPrimary}>
                Continue →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ─── Render: Finished Courses ─────────────────────────────────────────────
  const renderFinished = () => (
    <div>
      <h2 style={{ color: "#1e293b", marginBottom: "20px" }}>Finished Courses</h2>
      {completedCourses.length === 0 ? (
        <p style={{ color: "#94a3b8" }}>No completed courses yet.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
          {completedCourses.map((course) => (
            <div key={course.id || course.courseId} style={{ ...cardBase, opacity: 0.85 }}>
              <div style={{ background: "linear-gradient(135deg, #94a3b8, #64748b)", borderRadius: "8px", height: "6px", marginBottom: "14px" }} />
              <h4 style={{ color: "#1e293b", marginBottom: "6px" }}>{course.courseTitle}</h4>
              <span style={{ display: "inline-block", background: "#f1f5f9", color: "#64748b", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500", marginBottom: "12px" }}>
                ✅ Completed
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ─── Render: Recommendations ───────────────────────────────────────────────
  const renderRecommendations = () => (
    <div>
      <h2 style={{ color: "#1e293b", marginBottom: "20px" }}>Recommended for You</h2>
      {recommendations.length === 0 ? (
        <p style={{ color: "#94a3b8" }}>No recommendations at the moment.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
          {recommendations.map((course) => (
            <RecommendationCard
              key={course.courseId}
              course={course}
              isEnrolled={enrolledCourseIds.includes(Number(course.courseId || course.id))}
              isAdmin={isAdmin}
              onEnroll={handleEnroll}
            />
          ))}
        </div>
      )}
    </div>
  );

  // ─── Render: Certificates ────────────────────────────────────────────────
  const renderCertificates = () => {
    const completedList = completedCourses;

    const handlePrint = () => {
      window.print();
    };

    if (certCourse) {
      // ── Certificate Preview ──
      const certDate = certCourse.completedDate || new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });
      return (
        <div>
          <button
            onClick={() => setCertCourse(null)}
            style={{ marginBottom: "20px", padding: "8px 18px", background: "#64748b", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}
          >
            ← Back to Certificates
          </button>

          {/* Certificate Card */}
          <div id="certificate" style={{
            maxWidth: "700px", margin: "0 auto",
            background: "white", borderRadius: "20px",
            border: "3px solid #6366f1",
            padding: "48px 40px",
            textAlign: "center",
            boxShadow: "0 8px 32px rgba(99,102,241,0.2)",
            position: "relative",
            overflow: "hidden",
          }}>
            {/* Decorative border inside */}
            <div style={{ position: "absolute", top: "12px", left: "12px", right: "12px", bottom: "12px", border: "1px solid #c7d2fe", borderRadius: "12px", pointerEvents: "none" }} />

            {/* Header */}
            <div style={{ fontSize: "14px", color: "#6366f1", fontWeight: "700", letterSpacing: "3px", marginBottom: "8px", textTransform: "uppercase" }}>
              LeoCystem
            </div>
            <h1 style={{ fontSize: "32px", color: "#1e293b", fontWeight: "800", marginBottom: "8px", letterSpacing: "1px" }}>
              Certificate of Completion
            </h1>
            <div style={{ width: "60px", height: "3px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", margin: "0 auto 32px", borderRadius: "2px" }} />

            <p style={{ color: "#64748b", fontSize: "15px", marginBottom: "12px" }}>This is to certify that</p>
            <h2 style={{ fontSize: "28px", color: "#1e293b", fontWeight: "700", marginBottom: "12px", fontStyle: "italic" }}>
              {studentName}
            </h2>
            <p style={{ color: "#64748b", fontSize: "15px", marginBottom: "12px" }}>has successfully completed the course</p>
            <h3 style={{ fontSize: "22px", color: "#6366f1", fontWeight: "700", marginBottom: "24px" }}>
              {certCourse.courseTitle}
            </h3>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "40px", paddingTop: "20px", borderTop: "1px solid #e2e8f0" }}>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "4px" }}>Date</div>
                <div style={{ color: "#475569", fontWeight: "600", fontSize: "14px" }}>{certDate}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "4px" }}>Platform</div>
                <div style={{ color: "#6366f1", fontWeight: "700", fontSize: "14px" }}>LeoCystem</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "4px" }}>Signature</div>
                <div style={{ color: "#475569", fontWeight: "600", fontSize: "14px" }}>Admin</div>
              </div>
            </div>
          </div>

          {/* Download Button */}
          <div style={{ textAlign: "center", marginTop: "24px" }}>
            <button
              onClick={handlePrint}
              style={{ padding: "12px 32px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px", boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}
            >
              🖨️ Download / Print
            </button>
          </div>
        </div>
      );
    }

    // ── Certificates List ──
    return (
      <div>
        <h2 style={{ color: "#1e293b", marginBottom: "20px" }}>🎓 My Certificates</h2>

        {completedList.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: "60px", marginBottom: "20px" }}>🎓</div>
            <p style={{ color: "#64748b", fontSize: "15px" }}>No certificates yet.</p>
            <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: "8px" }}>Complete enrolled courses to earn certificates.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
            {completedList.map((course) => (
              <div key={course.id || course.courseId} style={{
                ...cardBase, borderTop: "4px solid #f59e0b",
                display: "flex", flexDirection: "column", gap: "14px",
              }}>
                <div style={{ fontSize: "40px" }}>🏆</div>
                <div>
                  <h4 style={{ color: "#1e293b", marginBottom: "6px", fontSize: "16px" }}>{course.courseTitle}</h4>
                  <span style={{ display: "inline-block", background: "#fef3c7", color: "#b45309", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500" }}>
                    ✅ Completed
                  </span>
                </div>
                <button
                  onClick={() => setCertCourse({ courseTitle: course.courseTitle, completedDate: new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) })}
                  style={{ padding: "9px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px", marginTop: "auto" }}
                >
                  🎓 View Certificate
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ─── Main Layout ─────────────────────────────────────────────────────────
  return (
    <>
      {/* Print styles — hide everything except certificate */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #certificate, #certificate * { visibility: visible; }
          #certificate {
            position: absolute; left: 0; top: 0;
            width: 100%; border: none; box-shadow: none;
          }
        }
      `}</style>

      <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: "240px",
        background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
        display: "flex", flexDirection: "column",
        padding: "24px 0",
        boxShadow: "2px 0 12px rgba(0,0,0,0.25)",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "20px", fontWeight: "700", color: "white", letterSpacing: "0.5px" }}>
            <span style={{ color: "#34d399" }}>Leo</span>System
          </div>
          <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>Student Portal</div>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1 }}>
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => item.key === "logout" ? handleLogout() : setActiveView(item.key)}
              style={{
                width: "100%",
                display: "flex", alignItems: "center",
                gap: "12px", padding: "12px 20px",
                background: activeView === item.key ? "rgba(16,185,129,0.2)" : "transparent",
                color: activeView === item.key ? "#6ee7b7" : "#94a3b8",
                border: "none",
                borderLeft: activeView === item.key ? "3px solid #10b981" : "3px solid transparent",
                cursor: "pointer", textAlign: "left", fontSize: "14px",
                fontWeight: activeView === item.key ? "600" : "400",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => { if (activeView !== item.key) { e.currentTarget.style.color = "white"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; } }}
              onMouseLeave={(e) => { if (activeView !== item.key) { e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.background = "transparent"; } }}
            >
              <span style={{ fontSize: "16px" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Student badge */}
        <div style={{ margin: "0 16px", padding: "12px", background: "rgba(16,185,129,0.12)", borderRadius: "10px", textAlign: "center" }}>
          <div style={{ fontSize: "13px", color: "#6ee7b7", fontWeight: "600" }}>{studentName}</div>
          <div style={{ fontSize: "11px", color: "#10b981", marginTop: "2px" }}>Student</div>
        </div>
      </div>

      {/* ── Content Area ── */}
      <div style={{
        flex: 1,
        background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
        overflowY: "auto", padding: "32px 36px",
      }}>
        {activeView === "dashboard" && renderDashboard()}
        {activeView === "enrolled" && renderEnrolled()}
        {activeView === "finished" && renderFinished()}
        {activeView === "recommendations" && renderRecommendations()}
        {activeView === "certificates" && renderCertificates()}
      </div>

    </div>
    </>
  );
};

export default StudentDashboard;
