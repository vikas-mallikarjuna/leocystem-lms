import { useState } from "react";
import { useNavigate } from "react-router-dom";
import WorkshopCard from "../components/WorkshopCard";
import api from "../api/axiosConfig";

const Workshops = ({ enrolledWorkshopIds, setEnrolledWorkshopIds, isAdmin }) => {
  const [workshops, setWorkshops] = useState([]);
  const [watchingWorkshop, setWatchingWorkshop] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadWorkshops = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/workshops");
      setWorkshops(res.data);
    } catch (error) {
      console.error("Failed to load workshops", error);
    } finally {
      setLoading(false);
    }
  };

  // Load on mount
  if (workshops.length === 0 && !loading) {
    loadWorkshops();
  }

  const handleEnroll = async (workshopId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }
    const confirmPayment = window.confirm("Workshop fee ₹99. Continue to payment?");
    if (!confirmPayment) return;
    try {
      await api.post(`/api/workshops/enroll/${workshopId}`);
      alert("Payment successful! Workshop enrolled.");
      setEnrolledWorkshopIds([...enrolledWorkshopIds, workshopId]);
    } catch (error) {
      alert(error.response?.data?.message || "Enrollment failed");
    }
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
    if (videoId) return `https://www.youtube.com/embed/${videoId[1]}`;
    return url;
  };

  // Show video player
  if (watchingWorkshop) {
    return (
      <div style={{ padding: "24px", maxWidth: "900px", margin: "0 auto" }}>
        <button
          onClick={() => setWatchingWorkshop(null)}
          style={{
            marginBottom: "20px", padding: "8px 20px",
            background: "#475569", color: "white", border: "none",
            borderRadius: "8px", cursor: "pointer", fontWeight: "600",
          }}
        >
          ← Back to Workshops
        </button>

        <h2 style={{ color: "#1e293b", marginBottom: "16px" }}>{watchingWorkshop.title}</h2>

        {watchingWorkshop.videoUrl ? (
          <iframe
            src={getEmbedUrl(watchingWorkshop.videoUrl)}
            title={watchingWorkshop.title}
            style={{ width: "100%", height: "480px", borderRadius: "12px", border: "none" }}
            allowFullScreen
          />
        ) : (
          <div style={{
            width: "100%", height: "480px", background: "#1e293b",
            borderRadius: "12px", display: "flex", alignItems: "center",
            justifyContent: "center", color: "white", fontSize: "18px",
          }}>
            No video available
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ color: "#1e293b", marginBottom: "20px", fontSize: "20px" }}>🎓 Available Workshops</h2>

      {loading ? (
        <p style={{ color: "#64748b" }}>Loading workshops...</p>
      ) : workshops.length === 0 ? (
        <p style={{ color: "#94a3b8" }}>No workshops available yet.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
          {workshops.map((workshop) => (
            <WorkshopCard
              key={workshop.id}
              workshop={workshop}
              isEnrolled={enrolledWorkshopIds.includes(workshop.id) || isAdmin}
              isAdmin={isAdmin}
              onEnroll={handleEnroll}
              onWatch={setWatchingWorkshop}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Workshops;
