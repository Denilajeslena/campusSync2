import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useClubAdminData } from "@/hooks/useClubAdminData";
import { useAuthStore } from "@/lib/authStore";
import { 
  Search, CheckCircle, XCircle, Clock, Users, Calendar, 
  TrendingUp, Award, MapPin, Phone, GraduationCap,
  Filter, Download, Eye, X, MessageSquare, BarChart3,
  PieChart, Activity, CheckSquare
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart as RechartsPieChart, Cell, LineChart, Line, Pie
} from "recharts";

// Enhanced KPI calculation functions
const calculateKPIs = (registrations: any[]) => {
  const total = registrations.length;
  const approved = registrations.filter(r => r.status === 'approved' || r.status === 'checked-in').length;
  const attended = registrations.filter(r => r.attended).length;
  const pending = registrations.filter(r => r.status === 'pending').length;
  const checkedIn = registrations.filter(r => r.status === 'checked-in').length;
  
  const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;
  const attendanceRate = approved > 0 ? Math.round((attended / approved) * 100) : 0;
  
  const approvedRegs = registrations.filter(r => r.approvalTime);
  const avgApprovalTime = approvedRegs.length > 0 ? 
    Math.round(approvedRegs.reduce((sum, r) => sum + (r.approvalTime || 0), 0) / approvedRegs.length) : 0;
  
  const eventCounts = registrations.reduce((acc, r) => {
    acc[r.eventTitle] = (acc[r.eventTitle] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const mostPopularEvent = Object.entries(eventCounts).sort(([,a], [,b]) => (b as number) - (a as number))[0]?.[0] || 'N/A';
  
  const firstTimeParticipants = registrations.filter(r => r.pastEventsAttended === 0).length;
  
  return {
    total, approved, attended, pending, checkedIn,
    approvalRate, attendanceRate, avgApprovalTime,
    mostPopularEvent, firstTimeParticipants
  };
};

// Enhanced stat card with animation
function EnhancedStatCard({ 
  title, value, icon, subtext, delay = 0, color = "green" 
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  subtext?: string;
  delay?: number;
  color?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);
  
  useState(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  });

  return (
    <Card className={`bg-black/40 border border-gray-600/30 rounded-3xl hover:border-gray-500/50 transition-all duration-300 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`}>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-2">{title}</p>
          <p className="text-4xl font-bold text-white mb-2">{value}</p>
          {subtext && <p className="text-sm text-green-400 flex items-center"><span className="mr-1">↗</span>{subtext}</p>}
        </div>
        <div className="p-4 bg-white rounded-full">
          <div className="text-gray-800">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

// Registration detail panel
function RegistrationDetailPanel({ 
  registration, 
  onClose, 
  onApprove, 
  onReject 
}: {
  registration: any;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const [adminNote, setAdminNote] = useState(registration.adminNote || '');

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-background border-l shadow-xl z-50 overflow-y-auto">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Registration Details</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center">
              <span className="text-white font-bold">
                {registration.studentName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold">{registration.studentName}</h3>
              <p className="text-sm text-muted-foreground">{registration.studentEmail}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Department</p>
              <p className="font-medium">{registration.department || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Year</p>
              <p className="font-medium">{registration.year || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Location</p>
              <p className="font-medium">{registration.location || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Phone</p>
              <p className="font-medium">{registration.phone || 'N/A'}</p>
            </div>
          </div>

          {registration.interestTags && registration.interestTags.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Interest Tags</p>
              <div className="flex flex-wrap gap-1">
                {registration.interestTags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs text-muted-foreground">Event</p>
            <p className="font-medium">{registration.eventTitle}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Past Events</p>
              <p className="font-medium">{registration.pastEventsAttended || 0}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Participation Score</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${registration.participationScore || 0}%` }}
                  />
                </div>
                <span className="text-sm font-medium">{registration.participationScore || 0}</span>
              </div>
            </div>
          </div>

          {registration.checkInTime && (
            <div>
              <p className="text-xs text-muted-foreground">Check-in Details</p>
              <p className="text-sm">
                {new Date(registration.checkInTime).toLocaleString()}
              </p>
              {registration.durationStayed && (
                <p className="text-xs text-muted-foreground">
                  Stayed for {registration.durationStayed} minutes
                </p>
              )}
            </div>
          )}

          <div>
            <label className="text-xs text-muted-foreground">Admin Note</label>
            <textarea
              className="w-full mt-1 p-2 border rounded-md text-sm"
              rows={3}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Add a note..."
            />
          </div>

          {registration.status === 'pending' && (
            <div className="flex gap-2">
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={() => onApprove(registration._id)}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve
              </Button>
              <Button 
                variant="outline" 
                className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => onReject(registration._id)}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ClubRegistrationsPage() {
  const clubSlug = useAuthStore(state => state.clubSlug);
  const { club, registrations, events, loading } = useClubAdminData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [participationFilter, setParticipationFilter] = useState<string>("all");
  const [selectedRegistration, setSelectedRegistration] = useState<any>(null);
  const [selectedRegistrations, setSelectedRegistrations] = useState<string[]>([]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter(registration => {
      const matchesSearch = 
        registration.studentName.toLowerCase().includes(search.toLowerCase()) ||
        registration.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        registration.eventTitle.toLowerCase().includes(search.toLowerCase()) ||
        (registration.department && registration.department.toLowerCase().includes(search.toLowerCase()));
      
      const matchesStatus = statusFilter === "all" || registration.status === statusFilter;
      const matchesEvent = eventFilter === "all" || registration.eventId === eventFilter;
      const matchesDepartment = departmentFilter === "all" || registration.department === departmentFilter;
      const matchesYear = yearFilter === "all" || registration.year === yearFilter;
      
      let matchesParticipation = true;
      if (participationFilter === "low") matchesParticipation = (registration.participationScore || 0) < 40;
      else if (participationFilter === "medium") matchesParticipation = (registration.participationScore || 0) >= 40 && (registration.participationScore || 0) < 70;
      else if (participationFilter === "high") matchesParticipation = (registration.participationScore || 0) >= 70;
      
      return matchesSearch && matchesStatus && matchesEvent && matchesDepartment && matchesYear && matchesParticipation;
    });
  }, [registrations, search, statusFilter, eventFilter, departmentFilter, yearFilter, participationFilter]);

  const kpis = useMemo(() => calculateKPIs(registrations), [registrations]);
  
  const departments = [...new Set(registrations.map(r => r.department).filter(Boolean))];
  const years = [...new Set(registrations.map(r => r.year).filter(Boolean))];

  // Analytics data
  const departmentData = departments.map(dept => ({
    name: dept,
    value: registrations.filter(r => r.department === dept).length
  }));

  const eventData = events.map(event => ({
    name: event.title.length > 15 ? event.title.substring(0, 15) + '...' : event.title,
    registrations: registrations.filter(r => r.eventId === event._id).length
  }));

  const attendanceTrend = Array.from({ length: 7 }, (_, i) => ({
    day: new Date(Date.now() - (6-i) * 24 * 60 * 60 * 1000).toLocaleDateString('en', { weekday: 'short' }),
    attended: Math.floor(Math.random() * 20) + 5
  }));

  const handleApprove = async (id: string) => {
    try {
      // API call would go here
      // await api.patch(`/club-admin/registrations/${id}/approve`);
      
      // Update local state
      const updatedRegistrations = registrations.map(reg => 
        reg._id === id ? { ...reg, status: 'approved' as const, approvedAt: new Date().toISOString() } : reg
      );
      // This would normally be handled by refetching data
      console.log('Approved registration:', id);
      setSelectedRegistration(null);
    } catch (error) {
      console.error('Failed to approve registration:', error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      // API call would go here
      // await api.patch(`/club-admin/registrations/${id}/reject`);
      
      // Update local state
      const updatedRegistrations = registrations.map(reg => 
        reg._id === id ? { ...reg, status: 'rejected' as const } : reg
      );
      console.log('Rejected registration:', id);
      setSelectedRegistration(null);
    } catch (error) {
      console.error('Failed to reject registration:', error);
    }
  };

  const handleBulkApprove = async () => {
    try {
      // API calls would go here
      for (const id of selectedRegistrations) {
        // await api.patch(`/club-admin/registrations/${id}/approve`);
      }
      console.log('Bulk approved:', selectedRegistrations);
      setSelectedRegistrations([]);
    } catch (error) {
      console.error('Failed to bulk approve:', error);
    }
  };

  const handleExport = () => {
    const csvData = filteredRegistrations.map(reg => ({
      'Student Name': reg.studentName,
      'Email': reg.studentEmail,
      'Department': reg.department || 'N/A',
      'Year': reg.year || 'N/A',
      'Event': reg.eventTitle,
      'Status': reg.status,
      'Registered Date': new Date(reg.registeredAt).toLocaleDateString(),
      'Participation Score': reg.participationScore || 0
    }));
    
    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nature-club-registrations-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'checked-in': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getParticipationLevel = (score: number) => {
    if (score >= 70) return { label: 'High', color: 'bg-green-100 text-green-800' };
    if (score >= 40) return { label: 'Medium', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Low', color: 'bg-red-100 text-red-800' };
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
        ))}
        <div className="text-center text-muted-foreground">Loading registrations...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            {club?.name || "Nature Club"} Registrations
            <span className="text-2xl">🌿</span>
          </h1>
          <p className="text-muted-foreground">
            Advanced registration management with rich insights
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          {selectedRegistrations.length > 0 && (
            <Button onClick={handleBulkApprove}>
              <CheckSquare className="w-4 h-4 mr-2" />
              Bulk Approve ({selectedRegistrations.length})
            </Button>
          )}
        </div>
      </div>

      {/* ENHANCED KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <EnhancedStatCard
          title="Total Registrations"
          value={kpis.total}
          icon={<Users className="w-6 h-6" />}
          subtext={`${kpis.pending} pending review`}
          delay={100}
          color="blue"
        />
        <EnhancedStatCard
          title="Approval Rate"
          value={`${kpis.approvalRate}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          subtext={`${kpis.approved} approved`}
          delay={200}
          color="green"
        />
        <EnhancedStatCard
          title="Attendance Rate"
          value={`${kpis.attendanceRate}%`}
          icon={<Activity className="w-6 h-6" />}
          subtext={`${kpis.attended} attended`}
          delay={300}
          color="purple"
        />
        <EnhancedStatCard
          title="Avg Approval Time"
          value={`${kpis.avgApprovalTime}h`}
          icon={<Clock className="w-6 h-6" />}
          subtext="Average processing time"
          delay={400}
          color="orange"
        />
        <EnhancedStatCard
          title="First-Time Participants"
          value={kpis.firstTimeParticipants}
          icon={<Award className="w-6 h-6" />}
          subtext="New to nature events"
          delay={500}
          color="yellow"
        />
      </div>

      {/* ANALYTICS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Registrations per Event
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={eventData}>
                <XAxis dataKey="name" fontSize={12} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="registrations" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Department Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <RechartsPieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  outerRadius={60}
                  dataKey="value"
                >
                  {departmentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(${index * 60}, 70%, 50%)`} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Attendance Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={attendanceTrend}>
                <XAxis dataKey="day" fontSize={12} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="attended" stroke="#16a34a" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ADVANCED FILTERS */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search registrations..."
                className="pl-9 pr-4 py-2 w-full rounded-lg bg-muted border border-border text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="checked-in">Checked-In</option>
            </select>

            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="all">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>

            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={participationFilter}
              onChange={(e) => setParticipationFilter(e.target.value)}
            >
              <option value="all">All Participation</option>
              <option value="high">High (70+)</option>
              <option value="medium">Medium (40-69)</option>
              <option value="low">Low (&lt;40)</option>
            </select>

            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
            >
              <option value="all">All Events</option>
              {events.map(event => (
                <option key={event._id} value={event._id}>
                  {event.title}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* ENHANCED REGISTRATIONS LIST */}
      <Card>
        <CardHeader>
          <CardTitle>Registrations ({filteredRegistrations.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredRegistrations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No registrations found matching your filters
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRegistrations.map((registration) => {
                const participationLevel = getParticipationLevel(registration.participationScore || 0);
                
                return (
                  <div
                    key={registration._id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => setSelectedRegistration(registration)}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={selectedRegistrations.includes(registration._id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          if (e.target.checked) {
                            setSelectedRegistrations([...selectedRegistrations, registration._id]);
                          } else {
                            setSelectedRegistrations(selectedRegistrations.filter(id => id !== registration._id));
                          }
                        }}
                      />
                      
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center">
                        <span className="text-sm font-bold text-white">
                          {registration.studentName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
                        </span>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{registration.studentName}</h3>
                          <Badge className={participationLevel.color} variant="secondary">
                            {participationLevel.label}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <div className="flex items-center gap-4">
                            <span>{registration.studentEmail}</span>
                            {registration.department && registration.year && (
                              <span className="flex items-center gap-1">
                                <GraduationCap className="w-3 h-3" />
                                {registration.department} - {registration.year}
                              </span>
                            )}
                            {registration.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {registration.location}
                              </span>
                            )}
                          </div>
                          <div className="font-medium text-foreground">{registration.eventTitle}</div>
                          <div className="flex items-center gap-2">
                            <span>Registered {new Date(registration.registeredAt).toLocaleDateString()}</span>
                            {(registration.pastEventsAttended || 0) > 0 && (
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                {registration.pastEventsAttended} past events
                              </span>
                            )}
                          </div>
                          {registration.interestTags && registration.interestTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {registration.interestTags.map((tag: string) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <Badge className={`${getStatusColor(registration.status)} mb-1`}>
                          {registration.status === 'checked-in' ? 'Checked-In' : 
                           registration.status.charAt(0).toUpperCase() + registration.status.slice(1)}
                        </Badge>
                        
                        {registration.attended !== undefined && (
                          <div>
                            <Badge variant={registration.attended ? 'default' : 'outline'} className="text-xs">
                              {registration.attended ? 'Attended' : 'No-Show'}
                            </Badge>
                          </div>
                        )}
                        
                        <div className="text-xs text-muted-foreground mt-1">
                          Score: {registration.participationScore || 0}
                        </div>
                      </div>

                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* REGISTRATION DETAIL PANEL */}
      {selectedRegistration && (
        <RegistrationDetailPanel
          registration={selectedRegistration}
          onClose={() => setSelectedRegistration(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
}