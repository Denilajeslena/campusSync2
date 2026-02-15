import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

import { QRCodeSVG } from "qrcode.react";


interface EventQRCardProps {
  event: {
    id: string;
    title: string;
  };
}



const EventQRCard: React.FC<EventQRCardProps> = ({ event }) => {
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(10);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);


  const generateQR = async () => {
  try {
    setLoading(true);
    setIsRefreshing(true);

    const res = await api.post(`/events/${event.id}/qr/generate`);

    setQrToken(res.data.sessionToken);
    setCountdown(10);

    setTimeout(() => {
      setIsRefreshing(false);
    }, 300);

  } catch (err: any) {
    console.error("QR generation error:", err);
  } finally {
    setLoading(false);
  }
};
const endQRSession = async () => {
  try {
    await api.post(`/events/${event.id}/qr/end`);
    setQrToken(null);
    setCountdown(10);
  } catch (err) {
    console.error("Failed to end session:", err);
  }
};


  // Countdown timer
  // Auto refresh every 10 seconds
useEffect(() => {
  if (!qrToken) return;

  const interval = setInterval(() => {
    setCountdown((prev) => {
      if (prev <= 1) {
        generateQR();   // 🔥 regenerate QR
        return 10;      // reset countdown
      }
      return prev - 1;
    });
  }, 1000);

  return () => clearInterval(interval);
}, [qrToken]);



 return (
  <div className="max-w-md mx-auto mt-10">
    <Card className="bg-gray-900 text-white rounded-xl shadow-lg">
      <CardContent className="p-8 text-center">

        <h2 className="text-2xl font-bold mb-4">{event.title}</h2>

  <Button
  onClick={generateQR}
  disabled={loading || !!qrToken}
>
  {loading
    ? "Generating..."
    : qrToken
    ? "QR Active"
    : "Generate Attendance QR"}
</Button>

        {loading && (
          <p className="text-sm text-gray-400">
            Generating QR...
          </p>
        )}

        {qrToken && (
          <div className="mt-6 flex flex-col items-center bg-slate-900 rounded-2xl p-6">

            <h3 className="text-lg font-semibold mb-4 text-white">
              {event.title}
            </h3>
<div className="mb-3">
  <span className="px-3 py-1 text-xs font-semibold bg-green-600 text-white rounded-full">
    QR Active
  </span>
</div>

<div
  className={`bg-white p-4 rounded-xl transition-opacity duration-300 ${
    isRefreshing ? "opacity-40" : "opacity-100"
  }`}
>


              <QRCodeSVG
                value={qrToken}
                size={220}
                level="H"
              />
            </div>

            <p className="mt-4 text-sm text-slate-400">
              Refreshing in{" "}
              <span className="font-bold text-white">
                {countdown}s
              </span>
            </p>
            <Button
  onClick={endQRSession}
  className="mt-4 bg-red-600 hover:bg-red-700"
>
  End Session
</Button>

          </div>
        )}

      </CardContent>
    </Card>
  </div>
);
}

export default EventQRCard;
