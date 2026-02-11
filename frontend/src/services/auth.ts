import { api } from "../lib/api";

export const loginUser = async (email: string, password: string) => {
  const res = await api.post("/auth/login", {
    email,
    password,
  });
  return res.data;
};

export const registerUser = async (
  name: string,
  email: string,
  password: string,
  role?: string
) => {
  const res = await api.post("/auth/register", {
    name,
    email,
    password,
    role: role || "user",
  });
  return res.data;
};
