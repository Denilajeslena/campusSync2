import { useState } from "react";
import QRCode from "react-qr-code";

export default function Attendance() {
  const [qrValue, setQrValue] = useState("event-id-123");

  const refreshQR = () => {
    setQrValue(`event-id-123-${Date.now()}`);
  };

  const deleteQR = () => {
    setQrValue("");
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Event Attendance</h2>

      {qrValue && (
        <div className="bg-white p-4 rounded-lg inline-block">
          <QRCode value={qrValue} size={200} />
        </div>
      )}

      <div className="mt-4 flex gap-4">
        <button onClick={refreshQR} className="bg-blue-500 px-4 py-2 rounded">
          Refresh QR
        </button>

        <button onClick={deleteQR} className="bg-red-500 px-4 py-2 rounded">
          Delete QR
        </button>
      </div>
    </div>
  );
}
