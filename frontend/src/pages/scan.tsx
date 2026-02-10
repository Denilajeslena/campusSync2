import { useState } from "react";
import { QrReader } from "react-qr-reader";
import { api } from "@/lib/api";

export default function ScanQR() {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async (result: any) => {
    if (!result?.text || loading) return;

    try {
      setLoading(true);
      const payload = JSON.parse(result.text);

      const res = await api.post("/student/attendance/scan", payload);

      setMessage(res.data.message);
    } catch (err: any) {
      setMessage(
        err.response?.data?.message || "Invalid or expired QR"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-white">
      <h1 className="text-2xl font-bold mb-4">Scan Attendance QR</h1>

      <div className="w-72">
        <QrReader
          constraints={{ facingMode: "environment" }}
          onResult={handleScan}
        />
      </div>

      {message && (
        <p className="mt-4 text-center text-lg">{message}</p>
      )}
    </div>
  );
}
