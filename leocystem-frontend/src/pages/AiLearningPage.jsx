import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import api from "../api/axiosConfig";

function AiLearningPage() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError("");
    setNotes("");

    try {
      const res = await api.post("/api/ai/generate-notes", { topic: topic.trim() });
      const generatedNotes = res.data.notes || "";

      if (!generatedNotes || generatedNotes.trim() === "") {
        setNotes("No notes generated for this topic. Please try a different topic or check if Ollama is running.");
      } else {
        setNotes(generatedNotes);
      }
    } catch (err) {
      console.error("Error generating notes:", err);
      setError("Failed to generate notes. Please ensure Ollama is running on localhost:11434");
      setNotes("");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !loading) {
      handleGenerate();
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px",
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      {/* Header */}
      <div style={{ maxWidth: "800px", margin: "0 auto 30px" }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: "rgba(255,255,255,0.2)",
            border: "none",
            color: "white",
            cursor: "pointer",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "20px",
            padding: "8px 16px",
            borderRadius: "8px",
          }}
        >
          ← Back
        </button>

        <div style={{ textAlign: "center", color: "white" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "700", marginBottom: "10px" }}>
            Learn with AI
          </h1>
          <p style={{ fontSize: "16px", opacity: 0.9 }}>
            Generate structured study notes powered by AI
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div style={{
        maxWidth: "800px",
        margin: "0 auto",
        background: "white",
        borderRadius: "20px",
        padding: "32px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
      }}>
        {/* Input Section */}
        <div style={{ marginBottom: "24px" }}>
          <label style={{
            display: "block",
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151",
            marginBottom: "8px",
          }}>
            Topic Name
          </label>
          <div style={{ display: "flex", gap: "12px" }}>
            <input
              type="text"
              placeholder="Enter a topic (e.g., JavaScript Functions, photosynthesis, etc.)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              style={{
                flex: 1,
                padding: "12px 16px",
                border: "2px solid #e5e7eb",
                borderRadius: "10px",
                fontSize: "15px",
                outline: "none",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
            />
            <button
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              style={{
                padding: "12px 28px",
                background: loading || !topic.trim()
                  ? "#9ca3af"
                  : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                fontSize: "15px",
                fontWeight: "600",
                cursor: loading || !topic.trim() ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{
                    display: "inline-block",
                    width: "16px",
                    height: "16px",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "white",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                  }} />
                  Generating...
                </span>
              ) : (
                "Generate Notes"
              )}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            padding: "12px 16px",
            background: "#fef2f2",
            border: "1px solid #fca5a5",
            borderRadius: "10px",
            color: "#dc2626",
            fontSize: "14px",
            marginBottom: "20px",
          }}>
            {error}
          </div>
        )}

        {/* Output Section */}
        <div>
          <label style={{
            display: "block",
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151",
            marginBottom: "8px",
          }}>
            Generated Notes
          </label>
          <div style={{
            minHeight: "300px",
            border: "2px solid #e5e7eb",
            borderRadius: "10px",
            padding: "24px",
            background: "#f9fafb",
          }}>
            {loading ? (
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "250px",
                color: "#6b7280",
              }}>
                <div style={{
                  width: "40px",
                  height: "40px",
                  border: "3px solid #e5e7eb",
                  borderTopColor: "#6366f1",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                  marginBottom: "16px",
                }} />
                <p style={{ fontSize: "15px" }}>Generating your notes...</p>
              </div>
            ) : notes ? (
              <div className="notes-content" style={{ color: "#1f2937", lineHeight: "1.7" }}>
                <ReactMarkdown>{notes}</ReactMarkdown>
              </div>
            ) : (
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "250px",
                color: "#9ca3af",
              }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>📝</div>
                <p style={{ fontSize: "15px" }}>
                  Enter a topic and click "Generate Notes" to get started
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .notes-content h1 {
          font-size: 22px;
          font-weight: 700;
          color: #1e293b;
          margin: 20px 0 10px;
        }
        .notes-content h2 {
          font-size: 18px;
          font-weight: 600;
          color: #334155;
          margin: 16px 0 8px;
        }
        .notes-content h3 {
          font-size: 15px;
          font-weight: 600;
          color: #475569;
          margin: 12px 0 6px;
        }
        .notes-content ul {
          padding-left: 24px;
          margin: 8px 0;
        }
        .notes-content li {
          margin: 6px 0;
        }
        .notes-content p {
          margin: 8px 0;
        }
        .notes-content code {
          background: #e5e7eb;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 13px;
        }
        .notes-content pre {
          background: #1f2937;
          color: #f9fafb;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
        }
        .notes-content pre code {
          background: none;
          padding: 0;
        }
      `}</style>
    </div>
  );
}

export default AiLearningPage;