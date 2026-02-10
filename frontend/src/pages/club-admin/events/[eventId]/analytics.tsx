import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function EventAnalytics() {
  const [match, params] = useRoute("/club/:clubSlug/admin/events/:eventId/analytics");
  const eventId = params?.eventId;
  const [, setLocation] = useLocation();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/club-admin/events/${eventId}/analytics`).then(res => {
      setData(res.data);
      setLoading(false);
    });
  }, [eventId]);

  if (loading) return null;
  if (!data) return <div className="p-6">No analytics found.</div>;

  return (
    <div className="space-y-8 p-4">
      <Button 
        variant="ghost" 
        className="mb-4" 
        onClick={() => window.history.back()}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>{data.event?.title || "Event Analytics"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6 mb-6">
            <Stat label="Total Registrations" value={data.totalRegistrations} />
            <Stat label="Present" value={data.presentCount} />
            <Stat label="Attendance %" value={`${data.attendancePercent}%`} />
          </div>
          <div style={{ width: "100%", height: 240 }}>
            {data.timeline?.length ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.timeline}>
                  <XAxis dataKey="time" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="present" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm">No attendance data yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-lg font-bold">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
