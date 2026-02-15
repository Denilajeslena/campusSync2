// import axios from "axios"; // Removed, not needed
import { api } from "../lib/api";

export const loginUser = async (
  email: string,
  password: string,
  deviceId: string
) => {
  const res = await api.post("/auth/login", {
    email,
    password,
    deviceId,
  });

  return res.data; // 🔥 VERY IMPORTANT
};

export const registerUser = async (
  name: string,
  email: string,
  password: string,
  role: string,
  clubId: string
) => {
  const res = await api.post("/auth/register", {
    name,
    email,
    password,
    role,
    clubId
  });
  return res.data;
};