import { useState } from "react";
import { Plus, Search, Filter, Eye, Edit, Copy, X, Calendar, MapPin, Users, Clock, Download, QrCode, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreateEventModal } from "@/components/CreateEventModal";
import { QRAnalyticsModal } from "@/components/QRAnalyticsModal";
import { useStore } from "@/lib/store";

interface Event {
  id: string;
  title: string;
  description: string;
  category: "Workshop" | "Seminar" | "Competition";
  date: string;
  time: string;
  venue: string;
  maxCapacity: number;
  registrationDeadline: string;
  status: "Draft" | "Pending" | "Approved" | "Live" | "Completed" | "Cancelled";
  registeredCount: number;
  image?: string;
  registrations: Array<{
    id: string;
    studentName: string;
    email: string;
    registeredAt: string;
  }>;
}

export default function Events() {
  const { events: storeEvents } = useStore();
  const [events, setEvents] = useState<Event[]>(storeEvents);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"upcoming" | "past">("upcoming");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const [newEvent, setNewEvent] = useState<Partial<Event>>({
    title: "",
    description: "",
    category: "Workshop",
    date: "",
    time: "",
    venue: "",
    maxCapacity: 50,
    registrationDeadline: "",
    status: "Draft"
  });

  const getStatusColor = (status: Event["status"]) => {
    const colors = {
      Draft: "bg-gray-500/10 text-gray-500 border-gray-500/20",
      Pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
      Approved: "bg-green-500/10 text-green-500 border-green-500/20",
      Live: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      Completed: "bg-purple-500/10 text-purple-500 border-purple-500/20",
      Cancelled: "bg-red-500/10 text-red-500 border-red-500/20"
    };
    return colors[status];
  };

  const getCategoryColor = (category: Event["category"]) => {
    const colors = {
      Workshop: "bg-blue-500/10 text-blue-500 border-blue-500/20",
      Seminar: "bg-orange-500/10 text-orange-500 border-orange-500/20",
      Competition: "bg-purple-500/10 text-purple-500 border-purple-500/20"
    };
    return colors[category];
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || event.status === statusFilter;
    const eventDate = new Date(event.date);
    const now = new Date();
    const matchesView = viewMode === "upcoming" ? eventDate >= now : eventDate < now;
    
    return matchesSearch && matchesStatus && matchesView;
  });

  const handleCreateEvent = (saveAsDraft: boolean = false) => {
    const event: Event = {
      ...newEvent,
      id: Date.now().toString(),
      status: saveAsDraft ? "Draft" : "Pending",
      registeredCount: 0,
      registrations: []
    } as Event;
    
    setEvents([...events, event]);
    setNewEvent({
      title: "",
      description: "",
      category: "Workshop",
      date: "",
      time: "",
      venue: "",
      maxCapacity: 50,
      registrationDeadline: "",
      status: "Draft"
    });
    setShowCreateModal(false);
  };

  const handleEventCreated = () => {
    // Refresh events list from store or API
    setEvents([...storeEvents]);
  };

  const handleDuplicateEvent = (event: Event) => {
    const duplicated: Event = {
      ...event,
      id: Date.now().toString(),
      title: `${event.title} (Copy)`,
      status: "Draft",
      registeredCount: 0,
      registrations: []
    };
    setEvents([...events, duplicated]);
  };

  const handleCancelEvent = () => {
    if (selectedEvent) {
      setEvents(events.map(e => 
        e.id === selectedEvent.id ? { ...e, status: "Cancelled" } : e
      ));
      setShowCancelModal(false);
      setSelectedEvent(null);
    }
  };

  const exportRegistrations = (event: Event) => {
    const csv = [
      "Name,Email,Registration Date",
      ...event.registrations.map(r => `${r.studentName},${r.email},${r.registeredAt}`)
    ].join("\n");
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.title}-registrations.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Events</h1>
          <p className="text-muted-foreground text-sm lg:text-base">Manage your club events</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Create Event
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative w-full sm:flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
              <SelectItem value="Live">Live</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "upcoming" | "past")}>
            <TabsList>
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="past">Past</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        {filteredEvents.map((event) => (
          <Card key={event.id} className="glass-card border-border/50 hover:border-primary/50 transition-all duration-300 group">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                    <CardTitle className="text-base lg:text-lg group-hover:text-primary transition-colors">
                      {event.title}
                    </CardTitle>
                    <Badge className={getCategoryColor(event.category)}>
                      {event.category}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {event.description}
                  </p>
                </div>
                <Badge className={getStatusColor(event.status)}>
                  {event.status}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2 lg:gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{new Date(event.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  <span>{event.time}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{event.venue}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="w-4 h-4 flex-shrink-0" />
                  <span>{event.registeredCount}/{event.maxCapacity}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Registration</span>
                  <span className="text-foreground font-medium">
                    {Math.round((event.registeredCount / event.maxCapacity) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-accent rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${(event.registeredCount / event.maxCapacity) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-1 flex-wrap">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1 text-xs"
                    onClick={() => {
                      setSelectedEvent(event);
                      setShowDetailsModal(true);
                    }}
                  >
                    <Eye className="w-3 h-3" />
                    View
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    <Edit className="w-3 h-3" />
                    Edit
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1 text-xs"
                    onClick={() => handleDuplicateEvent(event)}
                  >
                    <Copy className="w-3 h-3" />
                    Duplicate
                  </Button>
                </div>
                {event.status !== "Cancelled" && event.status !== "Completed" && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="gap-1 text-xs text-red-500 hover:text-red-600 self-start"
                    onClick={() => {
                      setSelectedEvent(event);
                      setShowCancelModal(true);
                    }}
                  >
                    <X className="w-3 h-3" />
                    Cancel
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Event Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
          <DialogHeader>
            <DialogTitle>Create New Event</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <Input
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  placeholder="Event title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <Select 
                  value={newEvent.category} 
                  onValueChange={(v) => setNewEvent({...newEvent, category: v as Event["category"]})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Workshop">Workshop</SelectItem>
                    <SelectItem value="Seminar">Seminar</SelectItem>
                    <SelectItem value="Competition">Competition</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                rows={3}
                value={newEvent.description}
                onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                placeholder="Event description"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Date</label>
                <Input
                  type="date"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Time</label>
                <Input
                  type="time"
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Max Capacity</label>
                <Input
                  type="number"
                  value={newEvent.maxCapacity}
                  onChange={(e) => setNewEvent({...newEvent, maxCapacity: parseInt(e.target.value)})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Venue</label>
                <Input
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent({...newEvent, venue: e.target.value})}
                  placeholder="Event venue"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Registration Deadline</label>
                <Input
                  type="date"
                  value={newEvent.registrationDeadline}
                  onChange={(e) => setNewEvent({...newEvent, registrationDeadline: e.target.value})}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button variant="outline" onClick={() => handleCreateEvent(true)}>
                Save as Draft
              </Button>
              <Button onClick={() => handleCreateEvent(false)}>
                Submit for Approval
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Event Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto mx-4">
          <DialogHeader>
            <DialogTitle>{selectedEvent?.title}</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Event Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Category:</span>
                        <Badge className={getCategoryColor(selectedEvent.category)}>
                          {selectedEvent.category}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <Badge className={getStatusColor(selectedEvent.status)}>
                          {selectedEvent.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Date:</span>
                        <span>{new Date(selectedEvent.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Time:</span>
                        <span>{selectedEvent.time}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Venue:</span>
                        <span>{selectedEvent.venue}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Capacity:</span>
                        <span>{selectedEvent.registeredCount}/{selectedEvent.maxCapacity}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button size="sm" className="gap-1" onClick={() => exportRegistrations(selectedEvent)}>
                      <Download className="w-3 h-3" />
                      Export CSV
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="gap-1"
                      onClick={() => {
                        setShowQRModal(true);
                        setShowDetailsModal(false);
                      }}
                    >
                      <BarChart3 className="w-3 h-3" />
                      QR & Analytics
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Registered Students ({selectedEvent.registrations.length})</h3>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {selectedEvent.registrations.map((reg) => (
                      <div key={reg.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-2 bg-accent/50 rounded gap-1">
                        <div>
                          <p className="font-medium text-sm">{reg.studentName}</p>
                          <p className="text-xs text-muted-foreground">{reg.email}</p>
                        </div>
                        <span className="text-xs text-muted-foreground self-start sm:self-auto">
                          {new Date(reg.registeredAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                    {selectedEvent.registrations.length === 0 && (
                      <p className="text-muted-foreground text-sm text-center py-4">
                        No registrations yet
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Event Modal */}
      <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Event</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Are you sure you want to cancel "{selectedEvent?.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCancelModal(false)}>
                Keep Event
              </Button>
              <Button variant="destructive" onClick={handleCancelEvent}>
                Cancel Event
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Event Modal */}
      <CreateEventModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onEventCreated={handleEventCreated}
      />

      {/* QR Analytics Modal */}
      {selectedEvent && (
        <QRAnalyticsModal
          open={showQRModal}
          onOpenChange={setShowQRModal}
          event={{
            id: selectedEvent.id,
            title: selectedEvent.title,
            date: selectedEvent.date,
            location: selectedEvent.venue,
            registered: selectedEvent.registeredCount,
            capacity: selectedEvent.maxCapacity
          }}
        />
      )}
    </div>
  );
}