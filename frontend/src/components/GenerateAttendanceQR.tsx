import React, { useState } from "react";
import { QRCodeSVG as QRCode } from "qrcode.react";
import { api } from "../lib/api";

interface Props {
  eventId: string;
}

export const GenerateAttendanceQR: React.FC<Props> = ({ eventId }) => {
  const [qrData, setQrData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/club-admin/events/${eventId}/attendance-qr`);
      setQrData(res.data.qrData);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to generate QR");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handleGenerate} disabled={loading} className="btn btn-primary">
        {loading ? "Generating..." : "Generate Attendance QR"}
      </button>
      {error && <div className="text-red-500 mt-2">{error}</div>}
      {qrData && (
        <div className="mt-4 flex flex-col items-center">
          <QRCode value={qrData} size={256} />
          <div className="mt-2 text-xs break-all">{qrData}</div>
        </div>
      )}
    </div>
  );
};
