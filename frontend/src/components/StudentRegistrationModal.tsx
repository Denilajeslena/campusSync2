import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Club {
  _id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  maxStudents: number;
  currentStudents: number;
  capacityApproved: boolean;
}

interface StudentRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
}

export default function StudentRegistrationModal({ isOpen, onClose, studentId }: StudentRegistrationModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClubs, setSelectedClubs] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    year: "",
    email: "",
    phone: ""
  });

  useEffect(() => {
    if (isOpen) {
      api.get("/student/clubs").then(res => setClubs(res.data));
    }
  }, [isOpen]);

  const handleClubSelect = (clubId: string) => {
    setSelectedClubs(prev => prev.includes(clubId) ? prev.filter(id => id !== clubId) : [...prev, clubId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData, studentId, clubs: selectedClubs };
      const response = await api.post("/student/register", payload);
      toast({ title: "Registration Submitted!", description: "Registration request sent. Awaiting club admin approval." });
      onClose();
      setFormData({ name: "", department: "", year: "", email: "", phone: "" });
      setSelectedClubs([]);
    } catch (error: any) {
      toast({ title: "Registration Failed", description: error.response?.data?.error || "Failed to submit registration", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Student Registration</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          </div>
          <div>
            <Label htmlFor="department">Department</Label>
            <Select value={formData.department} onValueChange={value => setFormData({ ...formData, department: value })}>
              <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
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
            <Label htmlFor="year">Year</Label>
            <Select value={formData.year} onValueChange={value => setFormData({ ...formData, year: value })}>
              <SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger>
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
            <Input id="email" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
          </div>
          <div>
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
          </div>
          <div>
            <Label>Club Selection</Label>
            <div className="grid grid-cols-2 gap-3">
              {clubs.map(club => (
                <div key={club._id} className={`border rounded p-3 flex flex-col items-start ${!club.capacityApproved || club.currentStudents >= club.maxStudents ? 'opacity-50 pointer-events-none' : ''}`}> 
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{club.name}</span>
                    {/* TODO: Add icon by category */}
                  </div>
                  <div className="text-xs text-muted-foreground">{club.description}</div>
                  <div className="mt-2 text-sm">
                    Capacity: {club.currentStudents}/{club.maxStudents} {club.currentStudents >= club.maxStudents ? <span className="text-red-500">Registration Full</span> : <span className="text-green-500">Available</span>}
                  </div>
                  <Button
                    type="button"
                    variant={selectedClubs.includes(club._id) ? "default" : "outline"}
                    className="mt-2"
                    disabled={!club.capacityApproved || club.currentStudents >= club.maxStudents}
                    onClick={() => handleClubSelect(club._id)}
                  >
                    {selectedClubs.includes(club._id) ? "Selected" : "Select"}
                  </Button>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={loading} className="flex-1">{loading ? "Submitting..." : "Submit Registration"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
