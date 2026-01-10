import { api } from "../lib/api";

export const registerForEvent = async (eventId: string) => {
  const res = await api.post(`/student/events/${eventId}/register`);
  return res.data;
};