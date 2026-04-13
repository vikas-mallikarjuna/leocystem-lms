import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import api from "../api/axiosConfig";

function StudentCoursePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // YouTube embed helper
  const getEmbedUrl = (url) => {
    if (!url) return null;
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
    if (videoId) return `https://www.youtube.com/embed/${videoId[1]}`;
    return url;
  };

  // Fetch course details
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.get(`/api/courses/${id}`);
        setCourse(res.data);
      } catch {
        // non-critical
      }
    };
    fetchCourse();
  }, [id]);

  // Fetch lessons + progress
  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);
        const lessonsRes = await api.get(`/api/lessons/course/${id}`);
        const progressRes = await api.get(`/api/student/progress/${id}`);

        const sorted = [...lessonsRes.data].sort((a, b) => {
          const ai = a.orderIndex ?? a.id;
          const bi = b.orderIndex ?? b.id;
          return ai - bi;
        });

        setLessons(sorted);
        setCompletedLessons(progressRes.data.map(Number));

        // Select first lesson or last-viewed
        if (sorted.length > 0) {
          setSelectedLesson(sorted[0]);
        }
      } catch (err) {
        console.error(err);
        if (err.response?.status === 404) {
          setError("You are not enrolled in this course.");
        } else if (err.response?.status === 403) {
          setError("Your enrollment has expired. Please renew to access.");
        } else {
          setError("Failed to load course. Please try again.");
        }
      }
    };
    fetchData();
  }, [id]);

  const markCompleted = async () => {
    if (!selectedLesson || completedLessons.includes(Number(selectedLesson.id))) return;
    try {
      await api.post(`/api/student/lesson/${selectedLesson.id}/complete`);
      const newCompleted = [...completedLessons, Number(selectedLesson.id)];
      setCompletedLessons(newCompleted);

      // Auto-advance to next unlocked lesson
      const nextIndex = lessons.findIndex(
        (l) => l.id === selectedLesson.id
      );
      if (nextIndex < lessons.length - 1) {
        setSelectedLesson(lessons[nextIndex + 1]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLessonSelect = (lesson) => {
    const idx = lessons.findIndex((l) => l.id === lesson.id);
    const isUnlocked = isAdmin || idx === 0 || completedLessons.includes(Number(lessons[idx - 1].id));
    if (isUnlocked) {
      setSelectedLesson(lesson);
      setSidebarOpen(false);
    }
  };

  const handlePrev = () => {
    const idx = lessons.findIndex((l) => l.id === selectedLesson?.id);
    if (idx > 0) setSelectedLesson(lessons[idx - 1]);
  };

  const handleNext = () => {
    const idx = lessons.findIndex((l) => l.id === selectedLesson?.id);
    if (idx < lessons.length - 1) setSelectedLesson(lessons[idx + 1]);
  };

  const handleGenerateNotes = () => {
    if (!topic.trim()) return;
    setLoading(true);
    setNotes("");

    const token = localStorage.getItem("token");
    const eventSource = new EventSource(`/api/notes/generate/stream?topic=${encodeURIComponent(topic)}&token=${encodeURIComponent(token || "")}`);

    eventSource.onmessage = (event) => {
      setNotes((prev) => prev + event.data);
    };

    eventSource.onerror = () => {
      eventSource.close();
      setLoading(false);
    };

    eventSource.onopen = () => {
      setLoading(false);
    };
  };

  const currentIndex = lessons.findIndex((l) => l.id === selectedLesson?.id);
  const progress = lessons.length === 0 ? 0
    : Math.round((completedLessons.length / lessons.length) * 100);
  const isCurrentCompleted = selectedLesson
    ? completedLessons.includes(Number(selectedLesson.id))
    : false;

  // Detect admin role from JWT
  const isAdmin = (() => {
    const token = localStorage.getItem("token");
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.role === "ADMIN";
    } catch {
      return false;
    }
  })();

  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center", marginTop: "80px" }}>
        <div style={{
          backgroundColor: "#fee2e2", border: "1px solid #fca5a5",
          borderRadius: "12px", padding: "24px", maxWidth: "500px", margin: "0 auto",
        }}>
          <h2 style={{ color: "#dc2626", marginBottom: "10px" }}>Access Denied</h2>
          <p style={{ color: "#7f1d1d" }}>{error}</p>
          <button
            onClick={() => navigate("/app")}
            style={{
              marginTop: "16px", padding: "10px 24px", backgroundColor: "#2563eb",
              color: "white", border: "none", borderRadius: "8px", cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', sans-serif", overflow: "hidden" }}>

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
            zIndex: 40, display: "none",
          }}
          className="mobile-overlay"
        />
      )}

      {/* ── Left Sidebar ── */}
      <aside
        style={{
          width: "300px",
          background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          position: "relative",
          zIndex: 50,
          transition: "transform 0.3s ease",
          transform: sidebarOpen ? "translateX(0)" : undefined,
        }}
      >
        {/* Course header */}
        <div style={{ padding: "20px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <button
            onClick={() => navigate("/app")}
            style={{
              background: "none", border: "none", color: "#94a3b8",
              cursor: "pointer", fontSize: "13px", display: "flex",
              alignItems: "center", gap: "6px", marginBottom: "12px",
              padding: "0",
            }}
          >
            ← Back to Dashboard
          </button>
          <h2 style={{ color: "white", fontSize: "15px", fontWeight: "700", lineHeight: "1.3", marginBottom: "10px" }}>
            {course?.title || "Loading..."}
          </h2>

          {/* Progress bar */}
          {!isAdmin && (
          <div style={{ marginBottom: "6px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#94a3b8", marginBottom: "5px" }}>
              <span>{completedLessons.length}/{lessons.length} lessons</span>
              <span style={{ color: "#10b981", fontWeight: "600" }}>{progress}%</span>
            </div>
            <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: "999px", height: "6px", overflow: "hidden" }}>
              <div style={{
                width: `${progress}%`, height: "100%",
                background: "linear-gradient(90deg, #10b981, #34d399)",
                borderRadius: "999px",
                transition: "width 0.6s ease",
              }} />
            </div>
          </div>
          )}

        </div>

        {/* Lesson list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 0" }}>
          {lessons.map((lesson, idx) => {
            const isCompleted = completedLessons.includes(Number(lesson.id));
            const isActive = selectedLesson?.id === lesson.id;
            const isUnlocked = idx === 0 || completedLessons.includes(Number(lessons[idx - 1].id));

            return (
              <button
                key={lesson.id}
                onClick={() => handleLessonSelect(lesson)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "12px 18px",
                  background: isActive ? "rgba(99,102,241,0.2)" : "transparent",
                  border: "none",
                  borderLeft: isActive ? "3px solid #6366f1" : "3px solid transparent",
                  cursor: isUnlocked ? "pointer" : "not-allowed",
                  opacity: isUnlocked ? 1 : 0.45,
                  textAlign: "left",
                  transition: "all 0.2s",
                }}
              >
                {/* Step indicator */}
                <div style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: "700",
                  flexShrink: 0,
                  marginTop: "1px",
                  background: isCompleted ? "#10b981"
                    : isActive ? "#6366f1"
                    : "#334155",
                  color: isCompleted || isActive ? "white" : "#94a3b8",
                }}>
                  {isCompleted ? "✓" : isUnlocked || isAdmin ? idx + 1 : "🔒"}
                </div>

                {/* Lesson info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    color: isActive ? "white" : "#cbd5e1",
                    fontSize: "13px",
                    fontWeight: isActive ? "600" : "400",
                    marginBottom: "3px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {lesson.title}
                  </div>
                  {lesson.estimatedMinutes && (
                    <div style={{ color: "#64748b", fontSize: "11px" }}>
                      ⏱ {lesson.estimatedMinutes} min
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "#f8fafc" }}>

        {/* Top bar */}
        <div style={{
          background: "white",
          padding: "14px 28px",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexShrink: 0,
        }}>
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(true)}
            style={{
              background: "none", border: "none", fontSize: "20px",
              cursor: "pointer", padding: "4px", display: "none",
            }}
            className="hamburger-btn"
          >
            ☰
          </button>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
              <h1 style={{ fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>
                {selectedLesson?.title || "Select a lesson"}
              </h1>
            </div>
            {selectedLesson && (
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "#64748b" }}>
                <span>Lesson {currentIndex + 1} of {lessons.length}</span>
                <span>•</span>
                {selectedLesson.estimatedMinutes && (
                  <span>⏱ {selectedLesson.estimatedMinutes} min</span>
                )}
                {isCurrentCompleted && (
                  <>
                    <span>•</span>
                    <span style={{ color: "#10b981", fontWeight: "600" }}>✓ Completed</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Progress pill */}
          {!isAdmin && (
          <div style={{
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: "999px",
            padding: "6px 14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}>
            <div style={{ width: "80px", background: "#e2e8f0", borderRadius: "999px", height: "5px", overflow: "hidden" }}>
              <div style={{ width: `${progress}%`, height: "100%", background: "#10b981", borderRadius: "999px", transition: "width 0.5s" }} />
            </div>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#15803d", whiteSpace: "nowrap" }}>
              {progress}%
            </span>
          </div>
          )}

          {/* Learn with AI Button */}
          <button
            onClick={() => navigate("/ai-learning")}
            style={{
              padding: "8px 16px",
              background: "linear-gradient(135deg, #8b5cf6, #a855f7)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)",
            }}
          >
            Learn with AI
          </button>

          {/* Generate Notes */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="text"
              placeholder="Enter topic..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGenerateNotes()}
              style={{
                padding: "7px 12px",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                fontSize: "13px",
                outline: "none",
                width: "160px",
              }}
            />
            <button
              onClick={handleGenerateNotes}
              disabled={loading}
              style={{
                padding: "7px 14px",
                background: loading ? "#94a3b8" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "600",
                fontSize: "13px",
                whiteSpace: "nowrap",
              }}
            >
              {loading ? "Generating..." : "Generate Notes"}
            </button>
          </div>
        </div>

        {/* Lesson content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "28px" }}>
          {selectedLesson ? (
            <div style={{ maxWidth: "900px", margin: "0 auto" }}>

              {/* Video */}
              {selectedLesson.videoUrl && (
                <div style={{
                  background: "#000",
                  borderRadius: "14px",
                  overflow: "hidden",
                  marginBottom: "24px",
                  aspectRatio: "16/9",
                }}>
                  <iframe
                    width="100%"
                    height="100%"
                    src={getEmbedUrl(selectedLesson.videoUrl)}
                    title={selectedLesson.title}
                    allowFullScreen
                    style={{ border: "none", display: "block" }}
                  />
                </div>
              )}

              {/* Lesson card */}
              <div style={{
                background: "white",
                borderRadius: "16px",
                padding: "28px",
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                border: "1px solid #f1f5f9",
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "16px",
                  flexWrap: "wrap",
                  gap: "12px",
                }}>
                  <div>
                    <div style={{
                      display: "inline-block",
                      background: "#e0e7ff",
                      color: "#4338ca",
                      padding: "3px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "600",
                      marginBottom: "8px",
                    }}>
                      Lesson {currentIndex + 1}
                    </div>
                    <h2 style={{ color: "#1e293b", fontSize: "20px", fontWeight: "700" }}>
                      {selectedLesson.title}
                    </h2>
                  </div>

                  {!isAdmin && (
                  /* Mark Complete */
                  <button
                    onClick={markCompleted}
                    disabled={isCurrentCompleted}
                    style={{
                      padding: "10px 22px",
                      background: isCurrentCompleted ? "#dcfce7" : "linear-gradient(135deg, #10b981, #059669)",
                      color: isCurrentCompleted ? "#15803d" : "white",
                      border: "none",
                      borderRadius: "10px",
                      cursor: isCurrentCompleted ? "default" : "pointer",
                      fontWeight: "700",
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "all 0.2s",
                      boxShadow: isCurrentCompleted ? "none" : "0 4px 12px rgba(16,185,129,0.35)",
                    }}
                  >
                    {isCurrentCompleted ? "✓ Completed" : "Mark as Completed"}
                  </button>
                  )}
                </div>

                {/* Content */}
                {selectedLesson.content && (
                  <p style={{ color: "#475569", fontSize: "15px", lineHeight: "1.7" }}>
                    {selectedLesson.content}
                  </p>
                )}

                {/* Generated Notes */}
                {notes && (
                  <div style={{
                    marginTop: "24px",
                    padding: "20px",
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    borderRadius: "12px",
                  }}
                  className="notes-box"
                  >
                    <h3 style={{ color: "#15803d", fontSize: "15px", fontWeight: "700", marginBottom: "10px" }}>
                      Generated Notes
                    </h3>
                    <ReactMarkdown>{notes}</ReactMarkdown>
                  </div>
                )}

                {/* Navigation buttons */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "28px",
                  paddingTop: "20px",
                  borderTop: "1px solid #f1f5f9",
                }}>
                  <button
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    style={{
                      padding: "10px 20px",
                      background: currentIndex === 0 ? "#f1f5f9" : "white",
                      color: currentIndex === 0 ? "#94a3b8" : "#475569",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      cursor: currentIndex === 0 ? "not-allowed" : "pointer",
                      fontWeight: "600",
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    ← Previous
                  </button>

                  {currentIndex < lessons.length - 1 && (
                    <button
                      onClick={handleNext}
                      style={{
                        padding: "10px 20px",
                        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
                      }}
                    >
                      Next Lesson →
                    </button>
                  )}

                  {currentIndex === lessons.length - 1 && !isCurrentCompleted && !isAdmin && (
                    <button
                      onClick={markCompleted}
                      style={{
                        padding: "10px 20px",
                        background: "linear-gradient(135deg, #10b981, #059669)",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      Finish Course ✓
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>📚</div>
              <p>No lessons available for this course yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .hamburger-btn { display: block !important; }
          .mobile-overlay { display: block !important; }

          aside {
            position: fixed !important;
            left: 0; top: 0; bottom: 0;
            transform: translateX(-100%);
          }
          aside.open { transform: translateX(0) !important; }

          main { width: 100% !important; }
        }
        .notes-box {
          line-height: 1.6;
        }
        .notes-box h1 {
          font-size: 18px;
          margin-top: 12px;
          margin-bottom: 8px;
        }
        .notes-box h2 {
          font-size: 16px;
          margin-top: 10px;
          margin-bottom: 6px;
        }
        .notes-box ul {
          padding-left: 20px;
          margin: 4px 0;
        }
        .notes-box p {
          margin: 4px 0;
        }
      `}</style>
    </div>
  );
}

export default StudentCoursePage;
