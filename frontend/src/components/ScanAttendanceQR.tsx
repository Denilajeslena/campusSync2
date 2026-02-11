import React, { useState } from "react";
import { QrReader } from "react-qr-reader";
import { api } from "../lib/api";

export const ScanAttendanceQR: React.FC = () => {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async (data: string | null) => {
    if (data) {
      setScanning(false);
      setError(null);
      try {
        const parsed = JSON.parse(data);
        if (!parsed.eventId || !parsed.token) {
          setError("Invalid QR code");
          return;
        }
        await api.post("/student/scan-attendance", {
          eventId: parsed.eventId,
          token: parsed.token,
        });
        setResult("Attendance marked successfully!");
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to mark attendance");
      }
    }
  };

  return (
    <div>
      <button onClick={() => setScanning(true)} className="btn btn-primary">
        Scan Attendance QR
      </button>
      {scanning && (
        <div className="mt-4">
          <QrReader
            constraints={{ facingMode: "environment" }}
            onResult={(result: any, error: any) => {
              if (!!result) handleScan(result.getText());
              if (!!error) setError("Camera error");
            }}
            style={{ width: "100%" }}
          />
        </div>
      )}
      {result && <div className="text-green-600 mt-2">{result}</div>}
      {error && <div className="text-red-500 mt-2">{error}</div>}
    </div>
  );
};
