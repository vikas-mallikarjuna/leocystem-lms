import { useEffect, useState } from "react";
import api from "../api/axiosConfig";

function AdminLessonManager() {

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [lessons, setLessons] = useState([]);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [editingLessonId, setEditingLessonId] = useState(null);

  // Load courses for dropdown
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get("/api/admin/courses");
        setCourses(res.data);
        if (res.data.length > 0) {
          setSelectedCourseId(res.data[0].id);
        }
      } catch (error) {
        console.error("Error loading courses:", error);
      }
    };
    fetchCourses();
  }, []);

  // Load lessons when course changes
  useEffect(() => {
    if (selectedCourseId) {
      fetchLessons(selectedCourseId);
    }
  }, [selectedCourseId]);

  const fetchLessons = async (courseId) => {
    try {
      const res = await api.get(`/api/admin/lessons/${courseId}`);
      setLessons(res.data);
    } catch (error) {
      console.error("Error loading lessons:", error);
    }
  };

  // Create or Update lesson
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLessonId) {
        // Update is not implemented on backend, just recreate
        await api.post("/api/admin/lessons", {
          title,
          content,
          videoUrl,
          courseId: selectedCourseId
        });
      } else {
        await api.post("/api/admin/lessons", {
          title,
          content,
          videoUrl,
          courseId: selectedCourseId
        });
      }

      setTitle("");
      setContent("");
      setVideoUrl("");
      setEditingLessonId(null);
      fetchLessons(selectedCourseId);

    } catch (error) {
      console.error("Error saving lesson:", error);
    }
  };

  // Edit lesson - populate form
  const editLesson = (lesson) => {
    setEditingLessonId(lesson.id);
    setTitle(lesson.title);
    setContent(lesson.content);
    setVideoUrl(lesson.videoUrl || "");
  };

  // Delete lesson
  const deleteLesson = async (lessonId) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      await api.delete(`/api/admin/lessons/${lessonId}`);
      fetchLessons(selectedCourseId);
    } catch (error) {
      console.error("Error deleting lesson:", error);
    }
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingLessonId(null);
    setTitle("");
    setContent("");
    setVideoUrl("");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin Lesson Manager</h2>

      {/* Course Selector */}
      <div style={{ marginBottom: "20px" }}>
        <label><strong>Select Course: </strong></label>
        <select
          value={selectedCourseId || ""}
          onChange={(e) => setSelectedCourseId(Number(e.target.value))}
          style={{ padding: "6px", marginLeft: "10px" }}
        >
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </div>

      {/* Create/Edit Lesson Form */}
      <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#f9fafb", borderRadius: "8px" }}>
        <h3>{editingLessonId ? "Edit Lesson" : "Create New Lesson"}</h3>

        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: "8px", width: "300px", marginRight: "10px" }}
        />

        <br /><br />

        <textarea
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ padding: "8px", width: "400px", height: "80px" }}
        />

        <br /><br />

        <input
          placeholder="Video URL (YouTube)"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          style={{ padding: "8px", width: "400px" }}
        />

        <br /><br />

        <button
          onClick={handleSubmit}
          style={{
            padding: "8px 16px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            marginRight: "10px"
          }}
        >
          {editingLessonId ? "Update Lesson" : "Create Lesson"}
        </button>

        {editingLessonId && (
          <button
            onClick={cancelEdit}
            style={{
              padding: "8px 16px",
              backgroundColor: "#6b7280",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Cancel
          </button>
        )}
      </div>

      {/* Lesson List */}
      <h3>Lessons for Selected Course</h3>
      {lessons.length === 0 ? (
        <p>No lessons found for this course.</p>
      ) : (
        lessons.map((lesson) => (
          <div key={lesson.id} style={{ border: "1px solid #ddd", margin: "10px 0", padding: "15px", borderRadius: "8px" }}>
            <h4 style={{ margin: "0 0 10px 0" }}>{lesson.title}</h4>
            <p style={{ color: "#666" }}>{lesson.content}</p>
            {lesson.videoUrl && (
              <p style={{ fontSize: "12px", color: "#888" }}>
                Video: {lesson.videoUrl}
              </p>
            )}
            <div style={{ marginTop: "10px" }}>
              <button
                onClick={() => editLesson(lesson)}
                style={{
                  padding: "6px 12px",
                  backgroundColor: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  marginRight: "10px"
                }}
              >
                Edit
              </button>
              <button
                onClick={() => deleteLesson(lesson.id)}
                style={{
                  padding: "6px 12px",
                  backgroundColor: "#dc2626",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminLessonManager;
