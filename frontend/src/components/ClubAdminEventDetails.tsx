import React, { useState } from "react";
import { motion } from "framer-motion";
import { generateAttendanceQR, endAttendanceQR } from "../services/attendance";
import "./attendance-page.css";

interface ClubAdminEventDetailsProps {
  eventId: string;
  isClubAdmin: boolean;
}

const ClubAdminEventDetails: React.FC<ClubAdminEventDetailsProps> = ({ eventId, isClubAdmin }) => {
  const [event, setEvent] = useState<any>(null);
  const [qrData, setQrData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateQR = async () => {
    setLoading(true);
    setError(null);
    try {
      const eventObj = await generateAttendanceQR(eventId);
      setEvent(eventObj);
      setQrData(eventObj.qrCode || null);
    } catch (err: any) {
      setError("Failed to generate QR");
      setQrData(null);
      setEvent((prev: any) => prev ? { ...prev, qrActive: false } : null);
    } finally {
      setLoading(false);
    }
  };

  const handleEndQR = async () => {
    setLoading(true);
    setError(null);
    try {
      const eventObj = await endAttendanceQR(eventId);
      setEvent(eventObj);
      // Do NOT remove QR image - keep it visible
    } catch (err: any) {
      setEvent((prev: any) => prev ? { ...prev, qrActive: false } : null);
      setError(err.response?.data?.message || "Failed to end QR");
    } finally {
      setLoading(false);
    }
  };

  if (!isClubAdmin) return null;

  // Updated badge logic
  let qrStatusText = "QR NOT GENERATED";
  let qrStatusType: "inactive" | "active" | "ended" = "inactive";
  if (event?.qrActive) {
    qrStatusText = "QR ACTIVE";
    qrStatusType = "active";
  } else if (event?.attendanceEndAt) {
    qrStatusText = "QR ENDED";
    qrStatusType = "ended";
  }

  return (
    <div className="attendance-page">
      <h1 className="event-title">Event Attendance QR</h1>
      <div className="qr-glow-wrapper" style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <motion.span
          className={`qr-status-badge ${
            qrStatusType === "active"
              ? "bg-green-100 text-green-800 border-green-400"
              : qrStatusType === "ended"
              ? "bg-red-100 text-red-800 border-red-400"
              : "bg-gray-100 text-gray-800 border-gray-400"
          } border px-3 py-1 rounded-full font-semibold text-sm`}
          style={{ position: 'absolute', top: 0, right: 0, margin: 12, zIndex: 2 }}
          animate={
            qrStatusType === "active" ? {
              boxShadow: [
                "0 0 0 0 rgba(34, 197, 94, 0.7)",
                "0 0 0 10px rgba(34, 197, 94, 0)",
                "0 0 0 0 rgba(34, 197, 94, 0)"
              ]
            } : qrStatusType === "ended" ? {
              boxShadow: [
                "0 0 0 0 rgba(239, 68, 68, 0.7)",
                "0 0 0 10px rgba(239, 68, 68, 0)",
                "0 0 0 0 rgba(239, 68, 68, 0)"
              ]
            } : {}
          }
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {qrStatusText}
        </motion.span>
        {event?.attendanceEndAt && qrData && (
          <motion.img
            src={qrData}
            alt="Attendance QR Code"
            style={{ width: 220, height: 220, background: 'white', borderRadius: 12, marginTop: 40 }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        )}
      </div>
      <div className="qr-actions">
        <button onClick={handleGenerateQR} disabled={!!event?.qrActive}>
          Generate QR
        </button>
        <button
          onClick={handleEndQR}
          disabled={!event?.qrActive}
        >
          End QR
        </button>
      </div>
      {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
    </div>
  );
};

export default ClubAdminEventDetails;
