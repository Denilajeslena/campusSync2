import { useState } from "react";
import { QrReader } from "react-qr-reader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

export default function AttendanceScanner() {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async (result: any) => {
    if (!result || !email) return;

    try {
      const qrData = JSON.parse(result.text);
      
      const res = await api.post("/student/attendance/scan", {
        eventId: qrData.eventId,
        token: qrData.token,
        email: email
      });

      setMessage(res.data.message);
      setIsScanning(false);
    } catch (error: any) {
      setMessage(error.response?.data?.message || "Invalid QR code");
      setIsScanning(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center">Mark Attendance</h1>
      
      <div>
        <Label htmlFor="email">Your Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your registered email"
          required
        />
      </div>

      {!isScanning ? (
        <Button 
          onClick={() => setIsScanning(true)}
          disabled={!email}
          className="w-full"
        >
          Start QR Scanner
        </Button>
      ) : (
        <div className="space-y-4">
          <QrReader
            constraints={{ facingMode: "environment" }}
            onResult={handleScan}
            className="w-full"
          />
          <Button 
            onClick={() => setIsScanning(false)}
            variant="outline"
            className="w-full"
          >
            Stop Scanner
          </Button>
        </div>
      )}

      {message && (
        <div className={`p-4 rounded-lg text-center ${
          message.includes("successfully") ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          {message}
        </div>
      )}
    </div>
  );
}