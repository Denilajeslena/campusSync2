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
    email: string;
    department: string;
    year: string;
    phone: string;
  };
  event: {
    _id: string;
    title: string;
  };
  registrationStatus: string;
  submittedAt: string;
}

export default function PendingRegistrations() {
  const { toast } = useToast();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchPendingRegistrations = async () => {
    try {
      const response = await api.get("/club-admin/pending-registrations");
      setRegistrations(response.data);
    } catch (error) {
      console.error("Failed to fetch pending registrations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingRegistrations();
  }, []);

  const handleApprove = async (registrationId: string) => {
    setProcessing(registrationId);
    try {
      await api.patch(`/club-admin/registrations/${registrationId}/approve`);
      toast({
        title: "Registration Approved",
        description: "Student has been approved and notified.",
      });
      fetchPendingRegistrations(); // Refresh list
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
      fetchPendingRegistrations(); // Refresh list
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
    return <div className="p-4">Loading pending registrations...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Pending Student Registrations
          <Badge variant="secondary">{registrations.length} pending</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {registrations.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No pending registrations
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((registration) => (
              <div key={registration._id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{registration.formData.name}</h3>
                    <p className="text-sm text-gray-600">{registration.formData.email}</p>
                    <p className="text-sm font-medium text-blue-600">{registration.event.title}</p>
                  </div>
                  <Badge variant="outline">Pending</Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                  <div>
                    <span className="font-medium">Department:</span>
                    <br />
                    {registration.formData.department}
                  </div>
                  <div>
                    <span className="font-medium">Year:</span>
                    <br />
                    {registration.formData.year}
                  </div>
                  <div>
                    <span className="font-medium">Phone:</span>
                    <br />
                    {registration.formData.phone}
                  </div>
                </div>
                
                <div className="text-xs text-gray-500 mb-4">
                  Submitted: {new Date(registration.submittedAt).toLocaleString()}
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleApprove(registration._id)}
                    disabled={processing === registration._id}
                    className="bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    {processing === registration._id ? "Processing..." : "Approve"}
                  </Button>
                  <Button 
                    onClick={() => handleReject(registration._id)}
                    disabled={processing === registration._id}
                    variant="destructive"
                    size="sm"
                  >
                    {processing === registration._id ? "Processing..." : "Reject"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}