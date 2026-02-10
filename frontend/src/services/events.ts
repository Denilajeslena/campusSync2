import { api } from "@/lib/api";

export const getEventById = async (eventId: string) => {
  const res = await api.get(`/club-admin/events/${eventId}`);
  return res.data;
};
