import axios from "axios";
import { useAuthStore } from "./authStore";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getClubBySlug = async (slug: string) => {
  const res = await api.get(`/clubs/${slug}`);
  return res.data;
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log("🚀 API Request:", {
      method: config.method,
      url: config.url,
      fullURL: `${config.baseURL}${config.url}`,
      hasToken: !!token,
    });

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("❌ API Error:", {
      status: error.response?.status,
      data: error.response?.data,
    });
    return Promise.reject(error);
  }
);