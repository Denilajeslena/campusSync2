import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, QrCode, Calendar, MapPin, Users, TrendingUp, Clock, Eye } from "lucide-react";
import QRCodeLib from "qrcode";

interface QRAnalyticsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: {
    id: string;
    title: string;
    date: string;
    location: string;
    registered: number;
    capacity: number;
  };
}

export function QRAnalyticsModal({ open, onOpenChange, event }: QRAnalyticsModalProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  
  const generateQRCode = async () => {
    try {
      const eventUrl = `${window.location.origin}/event/${event.id}/checkin`;
      const qrUrl = await QRCodeLib.toDataURL(eventUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff'
        }
      });
      setQrCodeUrl(qrUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeUrl) return;
    
    const link = document.createElement('a');
    link.download = `${event.title}-qr-code.png`;
    link.href = qrCodeUrl;
    link.click();
  };

  // Mock analytics data
  const analyticsData = {
    totalRegistrations: event.registered,
    totalAttendance: Math.floor(event.registered * 0.85),
    attendanceRate: 85,
    uniqueScans: Math.floor(event.registered * 0.82),
    duplicateScans: Math.floor(event.registered * 0.03),
    hourlyScans: [
      { hour: '09:00', scans: 5 },
      { hour: '10:00', scans: 12 },
      { hour: '11:00', scans: 18 },
      { hour: '12:00', scans: 8 },
      { hour: '13:00', scans: 15 },
      { hour: '14:00', scans: 22 },
      { hour: '15:00', scans: 10 }
    ]
  };

  React.useEffect(() => {
    if (open) {
      generateQRCode();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">QR Code & Analytics</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="qr-code" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="qr-code">QR Code</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="qr-code" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Event Info */}
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>{new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{event.registered}/{event.capacity} registered</span>
                  </div>
                  
                  <div className="pt-4 border-t border-border/50">
                    <h4 className="font-medium mb-2">Instructions</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Display this QR code at the event entrance</li>
                      <li>• Attendees scan to mark their attendance</li>
                      <li>• Real-time analytics available in Analytics tab</li>
                      <li>• Download for printing or sharing</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* QR Code */}
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <QrCode className="w-5 h-5" />
                      Event Check-in QR
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={downloadQRCode}
                      disabled={!qrCodeUrl}
                      className="gap-1"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                  {qrCodeUrl ? (
                    <div className="p-6 bg-white rounded-lg">
                      <img
                        src={qrCodeUrl}
                        alt="Event check-in QR code"
                        className="w-64 h-64"
                      />
                    </div>
                  ) : (
                    <div className="w-64 h-64 bg-accent/30 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <QrCode className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Generating QR code...</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="text-center">
                    <p className="font-medium">Scan to Check In</p>
                    <p className="text-sm text-muted-foreground">{event.title}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {/* Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="glass-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Registrations</p>
                      <p className="text-2xl font-bold">{analyticsData.totalRegistrations}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Attendance</p>
                      <p className="text-2xl font-bold">{analyticsData.totalAttendance}</p>
                    </div>
                    <Eye className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Attendance Rate</p>
                      <p className="text-2xl font-bold">{analyticsData.attendanceRate}%</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Unique Scans</p>
                      <p className="text-2xl font-bold">{analyticsData.uniqueScans}</p>
                    </div>
                    <QrCode className="w-8 h-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Hourly Scan Chart */}
            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Hourly Check-in Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.hourlyScans.map((data, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className="w-16 text-sm font-mono">{data.hour}</div>
                      <div className="flex-1 bg-accent/30 rounded-full h-6 relative">
                        <div
                          className="bg-primary h-6 rounded-full transition-all duration-500"
                          style={{ width: `${(data.scans / 25) * 100}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-xs font-medium">
                          {data.scans} scans
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Scan Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle>Scan Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Unique Scans</span>
                    <Badge variant="default">{analyticsData.uniqueScans}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Duplicate Scans</span>
                    <Badge variant="secondary">{analyticsData.duplicateScans}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">No-shows</span>
                    <Badge variant="outline">{analyticsData.totalRegistrations - analyticsData.totalAttendance}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle>Peak Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Busiest Hour</p>
                    <p className="text-lg font-semibold">2:00 PM - 3:00 PM</p>
                    <p className="text-sm text-muted-foreground">22 check-ins</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Average per Hour</p>
                    <p className="text-lg font-semibold">12.9 check-ins</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}