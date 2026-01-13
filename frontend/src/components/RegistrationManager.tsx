import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Registration {
  _id: string;
  formData: {
    name: string;
    department: string;
    year: string;
    email: string;
    phone: string;
  };
  registrationStatus: "pending" | "approved" | "rejected";
  attendance: "pending" | "present" | "absent";
  submittedAt: string;
}

interface RegistrationManagerProps {
  eventId: string;
}

export default function RegistrationManager({ eventId }: RegistrationManagerProps) {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRegistrations = async () => {
    try {
      const response = await api.get(`/club-admin/events/${eventId}/registrations`);
      setRegistrations(response.data);
    } catch (error) {
      console.error("Failed to fetch registrations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [eventId]);

  const handleApprove = async (registrationId: string) => {
    try {
      await api.patch(`/club-admin/registrations/${registrationId}/approve`);
      toast({
        title: "Registration Approved",
        description: "Student has been approved for the event.",
      });
      fetchRegistrations(); // Refresh list
    } catch (error: any) {
      toast({
        title: "Approval Failed",
        description: error.response?.data?.message || "Failed to approve registration",
        variant: "destructive"
      });
    }
  };

  const handleReject = async (registrationId: string) => {
    try {
      await api.patch(`/club-admin/registrations/${registrationId}/reject`);
      toast({
        title: "Registration Rejected",
        description: "Student registration has been rejected.",
      });
      fetchRegistrations(); // Refresh list
    } catch (error: any) {
      toast({
        title: "Rejection Failed",
        description: error.response?.data?.message || "Failed to reject registration",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return <div className="p-4">Loading registrations...</div>;
  }

  const pendingRegistrations = registrations.filter(r => r.registrationStatus === "pending");
  const approvedRegistrations = registrations.filter(r => r.registrationStatus === "approved");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Registration Management</h2>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{pendingRegistrations.length}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{approvedRegistrations.length}</div>
              <div className="text-sm text-gray-600">Approved</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">
                {registrations.filter(r => r.registrationStatus === "rejected").length}
              </div>
              <div className="text-sm text-gray-600">Rejected</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {pendingRegistrations.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">Pending Approvals</h3>
          <div className="space-y-4">
            {pendingRegistrations.map((registration) => (
              <Card key={registration._id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{registration.formData.name}</CardTitle>
                      <p className="text-sm text-gray-600">{registration.formData.email}</p>
                    </div>
                    <Badge variant="secondary">Pending</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <span className="font-medium">Department:</span> {registration.formData.department}
                    </div>
                    <div>
                      <span className="font-medium">Year:</span> {registration.formData.year}
                    </div>
                    <div>
                      <span className="font-medium">Phone:</span> {registration.formData.phone}
                    </div>
                    <div>
                      <span className="font-medium">Submitted:</span> {new Date(registration.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleApprove(registration._id)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Approve
                    </Button>
                    <Button 
                      onClick={() => handleReject(registration._id)}
                      variant="destructive"
                    >
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {approvedRegistrations.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">Approved Registrations</h3>
          <div className="space-y-2">
            {approvedRegistrations.map((registration) => (
              <Card key={registration._id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{registration.formData.name}</span>
                      <span className="text-gray-600 ml-2">({registration.formData.email})</span>
                    </div>
                    <div className="flex gap-2">
                      <Badge className="bg-green-100 text-green-800">Approved</Badge>
                      <Badge variant={registration.attendance === "present" ? "default" : "secondary"}>
                        {registration.attendance === "present" ? "Present" : "Attendance Pending"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}