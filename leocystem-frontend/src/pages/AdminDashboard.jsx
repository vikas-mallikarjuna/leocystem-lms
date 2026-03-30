import { useEffect, useState } from "react";
import api from "../api/axiosConfig";
import Spinner from "../components/Spinner";

const AdminDashboard = () => {
  // ─── State ────────────────────────────────────────────────────────────────
  const [activeView, setActiveView] = useState("dashboard"); // dashboard | courses | addCourse | lessons | workshops
  const [courses, setCourses] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalEnrollments, setTotalEnrollments] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [lessons, setLessons] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [workshops, setWorkshops] = useState([]);
  const [workshopTitle, setWorkshopTitle] = useState("");
  const [workshopVideoUrl, setWorkshopVideoUrl] = useState("");
  const [workshopPrice, setWorkshopPrice] = useState("99");

  // ─── Sidebar nav items ────────────────────────────────────────────────────
  const navItems = [
    { key: "dashboard", label: "Dashboard", icon: "📊" },
    { key: "courses", label: "All Courses", icon: "📚" },
    { key: "addCourse", label: "Add Course", icon: "➕" },
    { key: "lessons", label: "Lessons", icon: "🎬" },
    { key: "workshops", label: "Workshops", icon: "🎓" },
    { key: "application", label: "Application", icon: "🏠" },
    { key: "logout", label: "Logout", icon: "🚪" },
  ];

  // ─── Load stats ──────────────────────────────────────────────────────────
  const loadStats = async () => {
    try {
      const userRes = await api.get("/api/admin/users/count");
      const enrollRes = await api.get("/api/admin/enrollments/count");
      setTotalUsers(userRes.data);
      setTotalEnrollments(enrollRes.data);
    } catch {
      // stats endpoints may not exist — silently skip
    }
  };

  // ─── Load courses ─────────────────────────────────────────────────────────
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = searchKeyword
        ? await api.get(`/api/courses/search?keyword=${encodeURIComponent(searchKeyword)}`)
        : await api.get("/api/admin/courses");
      const data = searchKeyword ? response.data.content : response.data;
      setCourses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load courses", error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  // ─── Load lessons ────────────────────────────────────────────────────────
  const loadLessons = async (courseId) => {
    const res = await api.get(`/api/admin/lessons/${courseId}`);
    setLessons(res.data);
  };

  useEffect(() => {
    if (courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
      loadLessons(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  useEffect(() => {
    fetchCourses();
    loadStats();
  }, [searchKeyword]);

  // ─── Course handlers ─────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourseId) {
        await api.put(`/api/admin/courses/${editingCourseId}`, {
          title, description, category, videoUrl, notes,
        });
      } else {
        await api.post("/api/admin/courses", {
          title, description, category, videoUrl, notes,
        });
      }
      setTitle(""); setDescription(""); setCategory(""); setVideoUrl(""); setNotes("");
      setEditingCourseId(null);
      setActiveView("courses");
      fetchCourses();
    } catch (error) {
      console.error("Save failed", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await api.delete(`/api/admin/courses/${id}`);
      fetchCourses();
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const handleEdit = (course) => {
    setEditingCourseId(course.id);
    setTitle(course.title);
    setDescription(course.description);
    setCategory(course.category);
    setVideoUrl(course.videoUrl || "");
    setNotes(course.notes || "");
    setActiveView("addCourse");
  };

  const deleteLesson = async (lessonId, courseId) => {
    await api.delete(`/api/admin/lessons/${lessonId}`);
    loadLessons(courseId);
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) { alert("Select a course first"); return; }
    try {
      await api.post("/api/admin/lessons", {
        title: lessonTitle,
        content: lessonContent,
        videoUrl: lessonVideoUrl,
        courseId: selectedCourseId,
      });
      setLessonTitle(""); setLessonContent(""); setLessonVideoUrl("");
      loadLessons(selectedCourseId);
    } catch (error) {
      console.error("Failed to add lesson", error);
    }
  };

  // ─── Workshop handlers ───────────────────────────────────────────────────
  const loadWorkshops = async () => {
    try {
      const res = await api.get("/api/admin/workshops");
      setWorkshops(res.data);
    } catch (error) {
      console.error("Failed to load workshops", error);
    }
  };

  useEffect(() => {
    if (activeView === "workshops") {
      loadWorkshops();
    }
  }, [activeView]);

  const handleCreateWorkshop = async (e) => {
    e.preventDefault();
    if (!workshopTitle.trim()) { alert("Title is required"); return; }
    try {
      await api.post("/api/admin/workshops", {
        title: workshopTitle,
        videoUrl: workshopVideoUrl,
        price: workshopPrice ? parseFloat(workshopPrice) : 99,
      });
      setWorkshopTitle(""); setWorkshopVideoUrl(""); setWorkshopPrice("99");
      loadWorkshops();
      alert("Workshop created successfully!");
    } catch (error) {
      console.error("Failed to create workshop", error);
    }
  };

  const handleDeleteWorkshop = async (id) => {
    if (!window.confirm("Delete this workshop?")) return;
    try {
      await api.delete(`/api/admin/workshops/${id}`);
      loadWorkshops();
    } catch (error) {
      console.error("Failed to delete workshop", error);
    }
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
    if (videoId) return `https://www.youtube.com/embed/${videoId[1]}`;
    return url;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  // ─── Shared input style ──────────────────────────────────────────────────
  const inputStyle = {
    width: "100%", padding: "12px 14px", marginBottom: "14px",
    border: "1px solid #e2e8f0", borderRadius: "8px",
    fontSize: "14px", outline: "none", boxSizing: "border-box",
    transition: "border-color 0.2s",
  };

  const labelStyle = {
    display: "block", marginBottom: "6px", fontWeight: "600",
    color: "#475569", fontSize: "13px",
  };

  const btnPrimary = {
    padding: "10px 24px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "white", border: "none", borderRadius: "8px",
    cursor: "pointer", fontWeight: "600", fontSize: "14px",
    transition: "opacity 0.2s",
  };

  const btnDanger = {
    padding: "6px 14px", background: "#ef4444",
    color: "white", border: "none", borderRadius: "6px",
    cursor: "pointer", fontWeight: "500", fontSize: "13px",
  };

  const btnSecondary = {
    padding: "6px 14px", background: "#6366f1",
    color: "white", border: "none", borderRadius: "6px",
    cursor: "pointer", fontWeight: "500", fontSize: "13px",
  };

  // ─── Render: Dashboard ────────────────────────────────────────────────────
  const renderDashboard = () => (
    <div>
      <h2 style={{ marginBottom: "24px", color: "#1e293b" }}>Overview</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", marginBottom: "32px" }}>
        {[
          { label: "Total Courses", value: courses.length, icon: "📚", color: "#6366f1", bg: "#eef2ff" },
          { label: "Total Users", value: totalUsers, icon: "👥", color: "#10b981", bg: "#ecfdf5" },
          { label: "Enrollments", value: totalEnrollments, icon: "🎓", color: "#f59e0b", bg: "#fffbeb" },
        ].map((stat) => (
          <div key={stat.label} style={{
            background: stat.bg, borderRadius: "16px", padding: "24px",
            border: "1px solid", borderColor: stat.color + "30",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>{stat.icon}</div>
            <div style={{ fontSize: "32px", fontWeight: "700", color: stat.color }}>{stat.value}</div>
            <div style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <h3 style={{ marginBottom: "16px", color: "#1e293b" }}>Quick Actions</h3>
      <div style={{ display: "flex", gap: "12px" }}>
        <button onClick={() => setActiveView("addCourse")} style={{ ...btnPrimary, padding: "12px 28px" }}>+ Add New Course</button>
        <button onClick={() => setActiveView("courses")} style={{ ...btnSecondary, background: "#475569" }}>View All Courses</button>
        <button onClick={() => setActiveView("lessons")} style={{ ...btnSecondary, background: "#475569" }}>Manage Lessons</button>
      </div>
    </div>
  );

  // ─── Render: Courses ─────────────────────────────────────────────────────
  const renderCourses = () => (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h2 style={{ color: "#1e293b", margin: 0 }}>All Courses</h2>
        <button onClick={() => setActiveView("addCourse")} style={{ ...btnPrimary, padding: "8px 20px" }}>+ Add Course</button>
      </div>

      <div style={{ marginBottom: "20px", display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Search courses..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          style={{ ...inputStyle, marginBottom: 0, flex: 1, maxWidth: "320px" }}
        />
        {searchKeyword && (
          <button onClick={() => setSearchKeyword("")} style={{ ...btnDanger, background: "#64748b", padding: "10px 18px" }}>
            Clear
          </button>
        )}
      </div>

      {loading ? <Spinner /> : courses.length === 0 ? (
        <p style={{ color: "#94a3b8" }}>No courses found.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
          {courses.map((course) => (
            <div key={course.id} style={{
              background: "white", borderRadius: "14px", padding: "20px",
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)", border: "1px solid #f1f5f9",
              transition: "transform 0.2s, box-shadow 0.2s",
              onMouseEnter: (e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; },
              onMouseLeave: (e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.07)"; },
            }}>
              <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", borderRadius: "8px", height: "8px", marginBottom: "16px" }} />
              <h3 style={{ color: "#1e293b", marginBottom: "8px", fontSize: "16px" }}>{course.title}</h3>
              <p style={{ color: "#64748b", fontSize: "13px", marginBottom: "12px", minHeight: "36px" }}>
                {course.description?.substring(0, 80)}{course.description?.length > 80 ? "..." : ""}
              </p>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
                <span style={{ background: "#e0e7ff", color: "#4338ca", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500" }}>
                  {course.category}
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => handleEdit(course)} style={btnSecondary}>Edit</button>
                <button onClick={() => handleDelete(course.id)} style={btnDanger}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ─── Render: Add Course ──────────────────────────────────────────────────
  const renderAddCourse = () => (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <h2 style={{ color: "#1e293b", marginBottom: "24px", textAlign: "center" }}>
        {editingCourseId ? "✏️ Edit Course" : "➕ Add New Course"}
      </h2>
      <div style={{ background: "white", borderRadius: "16px", padding: "32px", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
        <form onSubmit={handleSubmit}>
          <div>
            <label style={labelStyle}>Title *</label>
            <input type="text" placeholder="e.g. Spring Boot Mastery" value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Description *</label>
            <textarea placeholder="Course description..." value={description} onChange={(e) => setDescription(e.target.value)} required style={{ ...inputStyle, height: "100px", resize: "vertical" }} />
          </div>
          <div>
            <label style={labelStyle}>Category *</label>
            <input type="text" placeholder="e.g. Programming" value={category} onChange={(e) => setCategory(e.target.value)} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Video URL (YouTube)</label>
            <input type="text" placeholder="https://youtube.com/..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Notes</label>
            <textarea placeholder="Instructor notes..." value={notes} onChange={(e) => setNotes(e.target.value)} style={{ ...inputStyle, height: "80px", resize: "vertical" }} />
          </div>
          <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
            <button type="submit" style={btnPrimary}>{editingCourseId ? "Update Course" : "Add Course"}</button>
            {editingCourseId && (
              <button type="button" onClick={() => { setEditingCourseId(null); setTitle(""); setDescription(""); setCategory(""); setVideoUrl(""); setNotes(""); }} style={{ ...btnDanger, background: "#64748b", padding: "10px 24px" }}>Cancel</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );

  // ─── Render: Lessons ─────────────────────────────────────────────────────
  const renderLessons = () => {
    return (
      <div>
        {/* ── Add Lesson Form ── */}
        <div style={{ background: "white", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "24px", borderTop: "4px solid #6366f1" }}>
          <h3 style={{ color: "#1e293b", marginBottom: "16px" }}>➕ Add New Lesson</h3>

          <div style={{ marginBottom: "14px" }}>
            <label style={labelStyle}>Select Course *</label>
            <select
              value={selectedCourseId || ""}
              onChange={(e) => { const cId = Number(e.target.value); setSelectedCourseId(cId); loadLessons(cId); }}
              style={{ ...inputStyle, maxWidth: "320px" }}
            >
              <option value="">-- Select Course --</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <form onSubmit={handleAddLesson}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
              <div>
                <label style={labelStyle}>Lesson Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Introduction to Java"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>YouTube Video URL</label>
                <input
                  type="text"
                  placeholder="https://youtube.com/watch?v=..."
                  value={lessonVideoUrl}
                  onChange={(e) => setLessonVideoUrl(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label style={labelStyle}>Content / Notes</label>
              <textarea
                placeholder="Lesson content or notes..."
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                style={{ ...inputStyle, height: "72px", resize: "vertical" }}
              />
            </div>
            <button type="submit" style={btnPrimary}>Add Lesson</button>
          </form>
        </div>

        {/* ── Lessons List ── */}
        <div style={{ background: "white", borderRadius: "14px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ color: "#1e293b", marginBottom: "16px" }}>📋 Lessons ({lessons.length})</h3>

          {lessons.length === 0 ? (
            <p style={{ color: "#94a3b8" }}>No lessons found. Select a course and add lessons above.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {lessons.map((lesson) => (
                <div key={lesson.id} style={{
                  padding: "16px",
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: "700", color: "#1e293b", fontSize: "15px", marginBottom: "4px" }}>{lesson.title}</div>
                      {lesson.content && <div style={{ color: "#64748b", fontSize: "13px" }}>{lesson.content}</div>}
                    </div>
                    <button onClick={() => deleteLesson(lesson.id, selectedCourseId)} style={btnDanger}>Delete</button>
                  </div>
                  {lesson.videoUrl && (
                    <div style={{ marginTop: "10px" }}>
                      <iframe
                        src={getEmbedUrl(lesson.videoUrl)}
                        title={lesson.title}
                        style={{ width: "100%", height: "220px", borderRadius: "10px", border: "none" }}
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ─── Render: Workshops ────────────────────────────────────────────────────
  const renderWorkshops = () => {
    return (
      <div>
        {/* ── Create Workshop Form ── */}
        <div style={{ background: "white", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: "24px", borderTop: "4px solid #10b981" }}>
          <h3 style={{ color: "#1e293b", marginBottom: "16px" }}>➕ Create New Workshop</h3>
          <form onSubmit={handleCreateWorkshop}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 100px", gap: "14px", marginBottom: "14px" }}>
              <div>
                <label style={labelStyle}>Workshop Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Excel Workshop"
                  value={workshopTitle}
                  onChange={(e) => setWorkshopTitle(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>YouTube Video URL</label>
                <input
                  type="text"
                  placeholder="https://youtube.com/watch?v=..."
                  value={workshopVideoUrl}
                  onChange={(e) => setWorkshopVideoUrl(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Price (₹)</label>
                <input
                  type="number"
                  placeholder="99"
                  value={workshopPrice}
                  onChange={(e) => setWorkshopPrice(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>
            <button type="submit" style={{ ...btnPrimary, background: "linear-gradient(135deg, #10b981, #059669)" }}>
              Create Workshop
            </button>
          </form>
        </div>

        {/* ── Workshops List ── */}
        <div style={{ background: "white", borderRadius: "14px", padding: "24px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ color: "#1e293b", marginBottom: "16px" }}>🎓 Workshops ({workshops.length})</h3>

          {workshops.length === 0 ? (
            <p style={{ color: "#94a3b8" }}>No workshops found. Create one above.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
              {workshops.map((workshop) => (
                <div key={workshop.id} style={{
                  background: "#f8fafc",
                  borderRadius: "12px",
                  padding: "20px",
                  border: "1px solid #e2e8f0",
                  borderTop: "4px solid #10b981",
                }}>
                  <h4 style={{ color: "#1e293b", marginBottom: "8px", fontSize: "15px" }}>{workshop.title}</h4>
                  <div style={{ marginBottom: "8px" }}>
                    <span style={{ background: "#dcfce7", color: "#15803d", padding: "2px 10px", borderRadius: "20px", fontSize: "13px", fontWeight: "700" }}>
                      ₹{workshop.price || 99}
                    </span>
                  </div>
                  {workshop.videoUrl && (
                    <p style={{ color: "#64748b", fontSize: "12px", marginBottom: "8px" }}>
                      Video: {workshop.videoUrl.length > 40 ? workshop.videoUrl.substring(0, 40) + "..." : workshop.videoUrl}
                    </p>
                  )}
                  <button onClick={() => handleDeleteWorkshop(workshop.id)} style={btnDanger}>Delete</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ─── Main Layout ─────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: "240px", background: "linear-gradient(180deg, #1e1b4b 0%, #1e293b 100%)",
        display: "flex", flexDirection: "column", padding: "24px 0",
        boxShadow: "2px 0 12px rgba(0,0,0,0.2)",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "22px", fontWeight: "700", color: "white", letterSpacing: "1px" }}>
            <span style={{ color: "#a78bfa" }}>Leo</span>System
          </div>
          <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "2px" }}>Admin Panel</div>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1 }}>
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => item.key === "logout" ? handleLogout() : item.key === "application" ? window.location.href = "/" : setActiveView(item.key)}
              style={{
                width: "100%", display: "flex", alignItems: "center",
                gap: "12px", padding: "12px 20px",
                background: activeView === item.key ? "rgba(99,102,241,0.25)" : "transparent",
                color: activeView === item.key ? "#c7d2fe" : "#94a3b8",
                border: "none", borderLeft: activeView === item.key ? "3px solid #818cf8" : "3px solid transparent",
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

        {/* Admin badge */}
        <div style={{ margin: "0 16px", padding: "12px", background: "rgba(99,102,241,0.15)", borderRadius: "10px", textAlign: "center" }}>
          <div style={{ fontSize: "13px", color: "#c7d2fe", fontWeight: "600" }}>admin@leo.com</div>
          <div style={{ fontSize: "11px", color: "#818cf8", marginTop: "2px" }}>Administrator</div>
        </div>
      </div>

      {/* ── Content Area ── */}
      <div style={{
        flex: 1, background: "linear-gradient(135deg, #f1f5f9 0%, #e0e7ff 100%)",
        overflowY: "auto", padding: "32px 36px",
      }}>
        {activeView === "dashboard" && renderDashboard()}
        {activeView === "courses" && renderCourses()}
        {activeView === "addCourse" && renderAddCourse()}
        {activeView === "lessons" && renderLessons()}
        {activeView === "workshops" && renderWorkshops()}
      </div>

    </div>
  );
};

export default AdminDashboard;
