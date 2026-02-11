import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function TestRegistrationForm({ eventId }: { eventId: string }) {
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    year: "",
    email: "",
    phone: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🚀 Test form submitted!');
    console.log('📋 Form data:', formData);
    
    // Test API connection first
    try {
      console.log('🔍 Testing API connection...');
      const testResponse = await api.get('/student/test');
      console.log('✅ API connection test:', testResponse.data);
    } catch (testError: any) {
      console.error('❌ API connection failed:', testError);
      alert('API connection failed: ' + (testError?.message || 'Unknown error'));
      return;
    }
    
    setLoading(true);
    
    try {
      console.log('📤 Sending registration request...');
      const response = await api.post(`/student/events/${eventId}/register`, formData);
      console.log('✅ Success:', response.data);
      alert('Registration request sent for approval');
    } catch (error: any) {
      console.error('❌ Error:', error);
      console.error('❌ Error response:', error.response);
      alert('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 border rounded-lg">
      <h2 className="text-xl font-bold mb-4">Test Registration Form</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          placeholder="Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        
        <select
          value={formData.department}
          onChange={(e) => setFormData({ ...formData, department: e.target.value })}
          className="w-full p-2 border rounded"
          required
        >
          <option value="">Select Department</option>
          <option value="CSE">Computer Science</option>
          <option value="ECE">Electronics</option>
        </select>
        
        <select
          value={formData.year}
          onChange={(e) => setFormData({ ...formData, year: e.target.value })}
          className="w-full p-2 border rounded"
          required
        >
          <option value="">Select Year</option>
          <option value="1">1st Year</option>
          <option value="2">2nd Year</option>
        </select>
        
        <Input
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        
        <Input
          placeholder="Phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          required
        />
        
        <Button 
          type="submit" 
          disabled={loading}
          className="w-full"
          onClick={() => console.log('🖱️ Button clicked!')}
        >
          {loading ? "Submitting..." : "Submit Registration"}
        </Button>
      </form>
    </div>
  );
}