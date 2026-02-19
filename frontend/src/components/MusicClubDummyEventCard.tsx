import React, { useState, useEffect } from "react";
import { QRCode } from "qrcode.react";

const DUMMY_EVENT = {
  eventId: "music-evt-001",
  clubId: "music-club-001",
  name: "Music Club Jam Session",
  date: "2026-02-20",
  time: "18:00",
  location: "Auditorium",
};

const DARK_PURPLE = "bg-[#2a003f] text-foreground";

const MusicClubDummyEventCard: React.FC = () => {
  const [showQR, setShowQR] = useState(false);
  const [qrData, setQrData] = useState<any>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number>(0);

  useEffect(() => {
    if (!showQR || !expiresAt) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const secondsLeft = Math.max(0, Math.floor((expiresAt - now) / 1000));
      setCountdown(secondsLeft);

      if (secondsLeft <= 0) {
        setShowQR(false);
        setQrData(null);
        setExpiresAt(null);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [showQR, expiresAt]);

  const handleGenerateQR = () => {
    const now = Date.now();
    const expires = now + 5 * 60 * 1000;
    setQrData({
      eventId: DUMMY_EVENT.eventId,
      clubId: DUMMY_EVENT.clubId,
      generatedAt: now,
      expiresAt: expires,
    });
    setExpiresAt(expires);
    setCountdown(5 * 60);
    setShowQR(true);
  };

  return (
    <div className={`mt-8 rounded-lg shadow-lg p-6 ${DARK_PURPLE}`}>
      <h2 className="text-2xl font-bold mb-2">Dummy Event</h2>
      <div className="mb-4">
        <div className="text-lg font-semibold">{DUMMY_EVENT.name}</div>
        <div className="text-sm opacity-80">
          {DUMMY_EVENT.date} &bull; {DUMMY_EVENT.time} &bull; {DUMMY_EVENT.location}
        </div>
      </div>
      <button
        className="bg-purple-700 hover:bg-purple-900 text-foreground font-semibold py-2 px-4 rounded transition mb-4"
        onClick={handleGenerateQR}
        disabled={showQR}
      >
        Generate QR
      </button>
      {showQR && qrData && (
        <div className="flex flex-col items-center mt-4">
          <QRCode
            value={JSON.stringify(qrData)}
            size={180}
            bgColor="#2a003f"
            fgColor="#fff"
            level="H"
          />
          <div className="mt-2 text-lg font-mono">
            Expires in:{" "}
            <span className="text-purple-300">
              {Math.floor(countdown / 60)
                .toString()
                .padStart(2, "0")}
              :
              {(countdown % 60).toString().padStart(2, "0")}
            </span>
          </div>
        </div>
      )}
      {!showQR && expiresAt && countdown === 0 && (
        <div className="mt-4 text-red-400 text-lg font-bold">QR Expired</div>
      )}
    </div>
  );
};

export default MusicClubDummyEventCard;
