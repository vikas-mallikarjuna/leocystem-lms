import axios from "axios";

// Create axios instance
const API = axios.create({
  baseURL: "http://localhost:8081/api",
});

export default API;

// Attach JWT automatically
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

// Dashboard API
export const getDashboard = () =>
  API.get("/student/dashboard");

// Recommendations API
export const getRecommendations = () => {
  return API.get("/student/recommendations");
};

// Enroll in a course
export const enrollCourse = (courseId) => {
  return API.post(`/student/enroll/${courseId}`);
};