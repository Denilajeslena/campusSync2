import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QrReader } from "react-qr-reader";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Registration {
  _id: string;
  registrationStatus: "pending" | "approved" | "rejected";
  attendance: "pending" | "present" | "absent";
  formData: {
    name: string;
    department: string;
    year: string;
    email: string;
    phone: string;
  };
}

import TestRegistrationForm from "@/components/TestRegistrationForm";

export default function EventRegistrationPage() {
  const [, params] = useRoute("/events/:eventId") as any;
  const eventId = params ? (params.eventId || '') : '';
  const { toast } = useToast();
  
  const [event, setEvent] = useState<any>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    year: "",
    email: "",
    phone: ""
  });

  // Check registration status on load
  useEffect(() => {
    const checkRegistrationStatus = async () => {
      try {
        // Get event details
        const eventResponse = await api.get(`/events/${eventId}`);
        setEvent(eventResponse.data);
        
        // Check if user has existing registration (using email from localStorage or prompt)
        const email = localStorage.getItem('userEmail') || prompt('Enter your email to check registration status:');
        if (email) {
          localStorage.setItem('userEmail', email);
          const regResponse = await api.get(`/student/registration-status?eventId=${eventId}&email=${email}`);
          setRegistration(regResponse.data);
          if (regResponse.data) {
            setFormData(regResponse.data.formData);
          }
        }
      } catch (error) {
        console.log('No existing registration found');
      } finally {
        setCheckingStatus(false);
      }
    };

    if (eventId) {
      checkRegistrationStatus();
    }
  }, [eventId]);

  // PART 1: Submit Registration
  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🚀 Form submitted with data:', formData);
    
    // Validate required fields
    if (!formData.name || !formData.department || !formData.year || !formData.email || !formData.phone) {
      alert('Please fill in all required fields');
      return;
    }
    
    setLoading(true);

    try {
      // Use eventId from route params in the API endpoint
      console.log('📤 Sending API request to:', `/registrations/${eventId}`);
      
      // Store email in localStorage for future use
      localStorage.setItem('userEmail', formData.email);
      console.log('💾 Stored email in localStorage:', formData.email);
      
      const response = await api.post(`/registrations/${eventId}`, formData);
      console.log('✅ API response:', response.data);
      
      setRegistration({
        _id: response.data.registrationId,
        registrationStatus: "pending",
        attendance: "pending",
        formData
      });

      // Show alert as requested
      alert('Registration request sent for approval');
      
      toast({
        title: "Registration Submitted!",
        description: "Registration request sent. Awaiting approval.",
      });
    } catch (error: any) {
      console.error('❌ Registration error:', error);
      alert('Registration failed: ' + (error.response?.data?.message || error.message));
      
      toast({
        title: "Registration Failed",
        description: error.response?.data?.message || "Failed to submit registration",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // PART 2: QR Attendance Scan
  const handleQRScan = async (result: any) => {
    if (!result) return;

    try {
      const qrData = JSON.parse(result.text);
      const email = localStorage.getItem('userEmail');
      
      const response = await api.post("/student/attendance/scan", {
        eventId: qrData.eventId,
        token: qrData.token,
        email: email
      });

      setRegistration(prev => prev ? { ...prev, attendance: "present" } : null);
      setIsScanning(false);

      toast({
        title: "Attendance Marked!",
        description: response.data.message,
      });
    } catch (error: any) {
      toast({
        title: "QR Scan Failed",
        description: error.response?.data?.message || "Invalid QR code",
        variant: "destructive"
      });
      setIsScanning(false);
    }
  };

  if (checkingStatus) {
    return <div className="p-6 text-center">Checking registration status...</div>;
  }

  const isApproved = registration?.registrationStatus === "approved";
  const isRegistered = !!registration;
  const attendanceMarked = registration?.attendance === "present";

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      {/* TEST FORM - Remove after debugging */}
      <TestRegistrationForm eventId="69664fa9a0d5fc64ebe7bfec" />
      
      <div className="text-center">
        <h1 className="text-3xl font-bold">{event?.title || "Event Registration"}</h1>
        <p className="text-gray-600 mt-2">Complete your registration and mark attendance</p>
      </div>

      {/* PART 1: REGISTRATION FORM */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">1</span>
            Event Registration
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!isRegistered ? (
            <form onSubmit={handleSubmitRegistration} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="department">Department *</Label>
                <Select 
                  value={formData.department} 
                  onValueChange={(value) => {
                    console.log('Department selected:', value);
                    setFormData({ ...formData, department: value });
                  }}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CSE">Computer Science</SelectItem>
                    <SelectItem value="ECE">Electronics</SelectItem>
                    <SelectItem value="MECH">Mechanical</SelectItem>
                    <SelectItem value="CIVIL">Civil</SelectItem>
                    <SelectItem value="EEE">Electrical</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="year">Year *</Label>
                <Select 
                  value={formData.year} 
                  onValueChange={(value) => {
                    console.log('Year selected:', value);
                    setFormData({ ...formData, year: value });
                  }}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1st Year</SelectItem>
                    <SelectItem value="2">2nd Year</SelectItem>
                    <SelectItem value="3">3rd Year</SelectItem>
                    <SelectItem value="4">4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <Button 
                type="submit" 
                disabled={loading} 
                className="w-full"
                onClick={() => console.log('💆 Submit button clicked!')}
              >
                {loading ? "Submitting..." : "Submit Registration"}
              </Button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-semibold text-green-800">Registration Status</h3>
                <p className="text-green-700">
                  {registration.registrationStatus === "pending" && "Registration request sent. Awaiting approval."}
                  {registration.registrationStatus === "approved" && "✅ Registration approved! You can now mark attendance."}
                  {registration.registrationStatus === "rejected" && "❌ Registration was rejected."}
                </p>
              </div>
              <div className="text-sm text-gray-600">
                <p><strong>Name:</strong> {registration.formData.name}</p>
                <p><strong>Email:</strong> {registration.formData.email}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* PART 2: ATTENDANCE QR SCAN */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className={`rounded-full w-6 h-6 flex items-center justify-center text-sm ${
              isApproved ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
            }`}>2</span>
            Mark Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!isApproved ? (
            <div className="text-center p-8 bg-gray-50 rounded-lg">
              <div className="text-gray-400 mb-4">🔒</div>
              <p className="text-gray-600">
                Attendance QR is available only after registration approval.
              </p>
            </div>
          ) : attendanceMarked ? (
            <div className="text-center p-8 bg-green-50 rounded-lg">
              <div className="text-green-600 mb-4">✅</div>
              <p className="text-green-800 font-semibold">
                Attendance marked successfully!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {!isScanning ? (
                <div className="text-center">
                  <p className="mb-4 text-gray-600">
                    Scan the QR code displayed by the club admin at the venue.
                  </p>
                  <Button onClick={() => setIsScanning(true)} className="w-full">
                    Start QR Scanner
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <QrReader
                    constraints={{ facingMode: "environment" }}
                    onResult={handleQRScan}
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
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}