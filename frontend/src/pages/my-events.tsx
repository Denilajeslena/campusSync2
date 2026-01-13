import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, CheckCircle, XCircle } from "lucide-react";

interface Registration {
  _id: string;
  registrationStatus: "pending" | "approved" | "rejected";
  attendance: "pending" | "present" | "absent";
  submittedAt: string;
  event: {
    _id: string;
    title: string;
    date: string;
    location: string;
  };
}

export default function MyEvents() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    console.log('📧 Email from localStorage:', email);
    if (email) {
      console.log('🔄 Fetching registrations for:', email);
      api.get(`/student/registrations?email=${email}`)
        .then((res) => {
          console.log('✅ API Response:', res.data);
          setRegistrations(res.data);
        })
        .catch((error) => {
          console.error('❌ Failed to fetch registrations:', error);
          console.error('Error details:', error.response?.data);
        })
        .finally(() => setLoading(false));
    } else {
      console.log('❌ No email found in localStorage');
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">Loading your events...</div>
      </div>
    );
  }

  const approvedRegistrations = registrations.filter(r => r.registrationStatus === "approved");
  const pendingRegistrations = registrations.filter(r => r.registrationStatus === "pending");
  const rejectedRegistrations = registrations.filter(r => r.registrationStatus === "rejected");

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Events</h1>
        <p className="text-muted-foreground mt-2">Track your event registrations and attendance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{approvedRegistrations.length}</div>
            <div className="text-sm text-muted-foreground">Approved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{pendingRegistrations.length}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{rejectedRegistrations.length}</div>
            <div className="text-sm text-muted-foreground">Rejected</div>
          </CardContent>
        </Card>
      </div>

      {/* Events List */}
      {registrations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Event Registrations</h3>
            <p className="text-muted-foreground">You haven't registered for any events yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {registrations.map((registration) => (
            <Card key={registration._id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      {registration.event.title}
                    </CardTitle>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {new Date(registration.event.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {registration.event.location}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Badge 
                      variant={
                        registration.registrationStatus === "approved" ? "default" :
                        registration.registrationStatus === "rejected" ? "destructive" :
                        "secondary"
                      }
                    >
                      {registration.registrationStatus === "approved" && <CheckCircle className="h-3 w-3 mr-1" />}
                      {registration.registrationStatus === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                      {registration.registrationStatus}
                    </Badge>
                    {registration.registrationStatus === "approved" && (
                      <Badge variant={registration.attendance === "present" ? "default" : "outline"}>
                        {registration.attendance === "present" ? "Attended" : "Attendance Pending"}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Registered: {new Date(registration.submittedAt).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
