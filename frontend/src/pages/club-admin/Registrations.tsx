import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock, User, Mail, GraduationCap, Calendar } from "lucide-react";

interface Registration {
  _id: string;
  formData: {
    name: string;
    email: string;
    department: string;
    year: string;
    phone: string;
  };
  event: {
    _id: string;
    title: string;
  };
  registrationStatus: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export default function ClubAdminRegistrations() {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchRegistrations = async () => {
    try {
      const response = await api.get("/club-admin/pending-registrations");
      setRegistrations(response.data);
    } catch (error) {
      console.error("Failed to fetch registrations:", error);
      toast({
        title: "Error",
        description: "Failed to load registrations",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleApprove = async (registrationId: string) => {
    setProcessing(registrationId);
    try {
      await api.patch(`/club-admin/registrations/${registrationId}/approve`);
      toast({
        title: "Registration Approved",
        description: "Student has been approved and notified.",
      });
      fetchRegistrations(); // Refresh list
    } catch (error: any) {
      toast({
        title: "Approval Failed",
        description: error.response?.data?.message || "Failed to approve registration",
        variant: "destructive"
      });
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (registrationId: string) => {
    setProcessing(registrationId);
    try {
      await api.patch(`/club-admin/registrations/${registrationId}/reject`);
      toast({
        title: "Registration Rejected",
        description: "Student has been rejected and notified.",
      });
      fetchRegistrations(); // Refresh list
    } catch (error: any) {
      toast({
        title: "Rejection Failed",
        description: error.response?.data?.message || "Failed to reject registration",
        variant: "destructive"
      });
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading registrations...</p>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = registrations.filter(r => r.registrationStatus === "pending").length;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Student Registrations</h1>
          <p className="text-muted-foreground mt-2">
            Manage registration requests for your events
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          <Clock className="h-4 w-4 mr-2" />
          {pendingCount} Pending
        </Badge>
      </div>

      {/* Registrations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Registration Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {registrations.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Registration Requests</h3>
              <p className="text-muted-foreground">
                When students register for your events, they'll appear here for approval.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-semibold">Student</th>
                    <th className="text-left p-4 font-semibold">Event</th>
                    <th className="text-left p-4 font-semibold">Details</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                    <th className="text-left p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((registration) => (
                    <tr key={registration._id} className="border-b hover:bg-muted/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold">{registration.formData.name}</p>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              {registration.formData.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span className="font-medium">{registration.event.title}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-2">
                            <GraduationCap className="h-3 w-3 text-muted-foreground" />
                            <span>{registration.formData.department} - Year {registration.formData.year}</span>
                          </div>
                          <div className="text-muted-foreground">
                            Submitted: {new Date(registration.submittedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge 
                          variant={
                            registration.registrationStatus === "approved" ? "default" :
                            registration.registrationStatus === "rejected" ? "destructive" :
                            "secondary"
                          }
                        >
                          {registration.registrationStatus}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {registration.registrationStatus === "pending" ? (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleApprove(registration._id)}
                              disabled={processing === registration._id}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              {processing === registration._id ? "..." : "Approve"}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(registration._id)}
                              disabled={processing === registration._id}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              {processing === registration._id ? "..." : "Reject"}
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            {registration.registrationStatus === "approved" ? "✅ Approved" : "❌ Rejected"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}