import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuthStore } from "@/lib/authStore";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import QRCode from "react-qr-code";
import EventQRCard from "./EventQRCard";
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  FileText,
  Image,
  QrCode,
  Timer,
  UserCheck,
  ArrowLeft,
  Download
} from "lucide-react";
import axios from "axios";
export default function EventDetailsPage() {
  const [location] = useLocation();
  const clubSlug = useAuthStore(state => state.clubSlug);
  const [, setLocation] = useLocation();
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qrActive, setQrActive] = useState(false);
  const [qrTimer, setQrTimer] = useState(0);
  const [qrData, setQrData] = useState("");
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  const eventId = location.split('/').pop();

  useEffect(() => {
    if (eventId) {
      fetchEvent();
      fetchAttendance();
    }
  }, [eventId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (qrActive && qrTimer > 0) {
      interval = setInterval(() => {
        setQrTimer(prev => {
          if (prev <= 1) {
            setQrActive(false);
            setQrData("");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [qrActive, qrTimer]);

  const fetchEvent = async () => {
    try {
      const response = await api.get(`/club-admin/events/${eventId}`);
      setEvent(response.data);
    } catch (error) {
      console.error('Failed to fetch event:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoadingAttendance(true);
      const response = await api.get(`/events/${eventId}/attendance`);
      setAttendance(response.data.attendees || []);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    } finally {
      setLoadingAttendance(false);
    }
  };

  const generateQR = async () => {
  try {
    setLoading(true);

    const token = useAuthStore.getState().token;

    const res = await axios.post(
      `http://localhost:5000/api/events/${event._id}/qr/generate`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setQrToken(res.data.sessionToken);
    setCountdown(10);
  } catch (err: any) {
    alert(err.response?.data?.message || "QR generation failed ❌");
  } finally {
    setLoading(false);
  }
};


  const endQR = async () => {
    try {
      await api.post(`/events/${eventId}/qr/end`);
      setQrActive(false);
      setQrTimer(0);
      setQrData("");
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to end QR');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Awaiting Approval</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'completed':
        return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Event not found</p>
        <Button onClick={() => setLocation(`/club/${clubSlug}/admin/events`)} className="mt-4">
          Back to Events
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setLocation(`/club/${clubSlug}/admin/events`)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </Button>
        {getStatusBadge(event.status)}
      </div>

      {/* Event Details */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl text-green-800 flex items-center gap-2">
                🌿 {event.title}
              </CardTitle>
              {event.category && (
                <p className="text-green-600 font-medium mt-1">{event.category}</p>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {event.description && (
            <p className="text-gray-700">{event.description}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-green-600" />
              <span>{new Date(event.date).toLocaleDateString()}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-green-600" />
              <span>{event.startTime} - {event.endTime}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-600" />
              <span>{event.venue}</span>
            </div>
            
            {event.maxParticipants && (
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                <span>Max: {event.maxParticipants} participants</span>
              </div>
            )}
          </div>

          {/* File attachments */}
          <div className="flex gap-4">
            {event.permissionDoc && (
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Permission Document
              </Button>
            )}
            
            {event.poster && (
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Image className="w-4 h-4" />
                Event Poster
              </Button>
            )}
          </div>

          {/* Rejection reason */}
          {event.status === 'rejected' && event.rejectionReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-medium text-red-800 mb-2">Rejection Reason:</h4>
              <p className="text-red-700">{event.rejectionReason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* QR Attendance Section - Only for approved events */}
      {event.status === 'approved' && (
        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <QrCode className="w-5 h-5" />
              QR Attendance
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {qrActive ? (
              <div className="text-center space-y-4">
                <div className="bg-white p-6 rounded-lg border-2 border-green-200 inline-block">
                  <QRCode value={qrData} size={200} />
                </div>
                
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <Timer className="w-5 h-5" />
                  <span className="font-mono text-lg">
                    {Math.floor(qrTimer / 60)}:{(qrTimer % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600">
                  Students can scan this QR code to mark their attendance
                </p>
                
                <Button 
                  onClick={endQR}
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                >
                  End QR Session
                </Button>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <p className="text-gray-600">QR attendance is not active</p>
                <Button 
                  onClick={generateQR}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <QrCode className="w-4 h-4 mr-2" />
                  Generate QR Code (45 minutes)
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Attendance List */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-green-600" />
              Attendance ({attendance.length})
            </CardTitle>
            
            {attendance.length > 0 && (
              <Button variant="outline" size="sm" onClick={fetchAttendance}>
                <Download className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          {loadingAttendance ? (
            <div className="text-center py-4">Loading attendance...</div>
          ) : attendance.length > 0 ? (
            <div className="space-y-2">
              {attendance.map((record, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <div>
                    <p className="font-medium">{record.studentId?.name}</p>
                    <p className="text-sm text-gray-600">{record.studentId?.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {new Date(record.scanTime).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No attendance records yet
            </div>
          )}
        </CardContent>
      </Card>
      {/* Show EventQRCard below all event details */}
      <div className="mt-8">
        <EventQRCard />
      </div>
    </div>
  );
}