import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuthStore } from "@/lib/authStore";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Clock, User } from "lucide-react";

export default function AttendanceScanPage() {
  const [location] = useLocation();
  const user = useAuthStore(state => state.user);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const [, setLocation] = useLocation();
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    scanTime?: string;
  } | null>(null);

  // Extract eventId from URL
  const eventId = location.split('/').pop()?.split('?')[0];
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const sessionToken = urlParams.get('token');

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/auth');
      return;
    }

    if (user?.role !== 'student') {
      setResult({
        success: false,
        message: 'Only students can mark attendance'
      });
      setLoading(false);
      return;
    }

    if (!eventId || !sessionToken) {
      setResult({
        success: false,
        message: 'Invalid QR code'
      });
      setLoading(false);
      return;
    }

    fetchEventAndMarkAttendance();
  }, [eventId, sessionToken, isAuthenticated, user]);

  const fetchEventAndMarkAttendance = async () => {
    try {
      // First get event details
      const eventResponse = await api.get(`/events/${eventId}`);
      setEvent(eventResponse.data);

      // Then mark attendance
      const attendanceResponse = await api.post(`/events/${eventId}/attendance/scan`, {
        sessionToken
      });

      setResult({
        success: true,
        message: attendanceResponse.data.message,
        scanTime: attendanceResponse.data.scanTime
      });

    } catch (error: any) {
      setResult({
        success: false,
        message: error.response?.data?.message || 'Failed to mark attendance'
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-spin" />
            <p className="text-lg">Processing attendance...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            {result?.success ? (
              <CheckCircle className="w-8 h-8 text-green-500" />
            ) : (
              <XCircle className="w-8 h-8 text-red-500" />
            )}
            Attendance Status
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {event && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-lg">{event.title}</h3>
              <p className="text-gray-600">{event.venue}</p>
              <p className="text-sm text-gray-500">
                {new Date(event.date).toLocaleDateString()}
              </p>
            </div>
          )}

          <div className={`p-4 rounded-lg ${
            result?.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <p className={`font-medium ${
              result?.success ? 'text-green-800' : 'text-red-800'
            }`}>
              {result?.message}
            </p>
            
            {result?.success && result.scanTime && (
              <p className="text-sm text-green-600 mt-2">
                Marked at: {new Date(result.scanTime).toLocaleString()}
              </p>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>{user.name} ({user.email})</span>
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              onClick={() => setLocation('/')}
              className="flex-1"
            >
              Back to Home
            </Button>
            
            {user?.role === 'student' && (
              <Button 
                onClick={() => setLocation('/dashboard')}
                variant="outline"
                className="flex-1"
              >
                My Dashboard
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}