import { api } from "@/lib/api";

export const endAttendanceQR = async (eventId: string) => {
  const res = await api.post(
    `/club-admin/events/${eventId}/end-qr`
  );
  return res.data;
};

export const generateAttendanceQR = async (eventId: string) => {
  const res = await api.post(
    `/club-admin/events/${eventId}/attendance-qr`
  );
  return res.data; // return the full event object
};
