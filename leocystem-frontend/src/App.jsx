import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ApplicationDashboard from "./pages/ApplicationDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import CourseDetails from "./pages/CourseDetails";

import ProtectedRoute from "./utils/ProtectedRoute";
import Navbar from "./components/Navbar";
import StudentCoursePage from "./pages/StudentCoursePage";
import AdminLessonManager from "./pages/AdminLessonManager";
import AiLearningPage from "./pages/AiLearningPage";

function App() {
  return (
    <BrowserRouter>
 
      <Navbar />

      <Routes>

        <Route path="/" element={<ApplicationDashboard />} />
        <Route path="/app" element={<ApplicationDashboard />} />
           
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/student/course/:id" element={<StudentCoursePage />} />
        <Route path="/ai-learning" element={<AiLearningPage />} />
        <Route path="/admin/lessons" element={<AdminLessonManager />} />

        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;