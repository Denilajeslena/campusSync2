import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSuperAdminStore } from "./store";
import {
  Calendar,
  Search,
  Filter,
  Download,
  XCircle,
  CheckCircle,
  Clock,
  Flag,
  Users
} from "lucide-react";

export default function Events() {
  const { events, cancelEvent, flagEvent } = useSuperAdminStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: string | null;
    eventId: string | null;
  }>({ open: false, type: null, eventId: null });

  // Filtered events based on search
  const filteredEvents = Array.isArray(events)
    ? events.filter(e =>
        e.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.clubName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // Event status counts
  const upcomingEvents = filteredEvents.filter(e => e.status === 'upcoming').length;
  const liveEvents = filteredEvents.filter(e => e.status === 'live').length;
  const flaggedEvents = filteredEvents.filter(e => e.status === 'flagged').length;
  const cancelledEvents = filteredEvents.filter(e => e.status === 'cancelled').length;

  // Helpers for status
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming': return Clock;
      case 'live': return CheckCircle;
      case 'flagged': return Flag;
      case 'cancelled': return XCircle;
      default: return Calendar;
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'secondary';
      case 'live': return 'success';
      case 'flagged': return 'warning';
      case 'cancelled': return 'destructive';
      default: return 'default';
    }
  };

  // Action handlers
  const handleAction = (type: string, eventId: string) => {
    setActionDialog({ open: true, type, eventId });
  };
  const confirmAction = () => {
    if (actionDialog.type === 'cancel' && actionDialog.eventId) {
      cancelEvent(actionDialog.eventId);
    } else if (actionDialog.type === 'flag' && actionDialog.eventId) {
      flagEvent(actionDialog.eventId);
    }
    setActionDialog({ open: false, type: null, eventId: null });
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Calendar className="h-8 w-8 text-primary" />
            Events Oversight
          </h1>
          <p className="text-muted-foreground">Monitor and manage all campus events</p>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Upcoming</p>
                <p className="text-2xl font-bold">{upcomingEvents}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Live</p>
                <p className="text-2xl font-bold">{liveEvents}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Flagged</p>
                <p className="text-2xl font-bold">{flaggedEvents}</p>
              </div>
              <Flag className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Cancelled</p>
                <p className="text-2xl font-bold">{cancelledEvents}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>All Events</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Array.isArray(filteredEvents) && filteredEvents.length > 0 ? (
                      filteredEvents.map((event) => {
                        const StatusIcon = getStatusIcon(event.status);
                        return (
                          <div key={event.id} className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                <Calendar className="w-6 h-6 text-primary" />
                              </div>
                              <div>
                                <h4 className="font-semibold">{event.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {event.clubName}  ¹ {new Date(event.date).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="text-center">
                                <p className="text-sm font-medium flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {event.attendees}
                                </p>
                                <p className="text-xs text-muted-foreground">Attendees</p>
                              </div>
                              <Badge variant={getStatusColor(event.status)} className="gap-1">
                                <StatusIcon className="h-3 w-3" />
                                {event.status}
                              </Badge>
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleAction('flag', event.id)}
                                >
                                  <Flag className="h-3 w-3 mr-1" />
                                  Flag
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => handleAction('cancel', event.id)}
                                >
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center text-muted-foreground py-12">
                        <p className="text-lg font-semibold mb-2">No events found</p>
                        <p>There are currently no events to display.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirm Action</DialogTitle>
                    <DialogDescription>
                      Are you sure you want to {actionDialog.type} this event?
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setActionDialog({ open: false, type: null, eventId: null })}
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant={actionDialog.type === 'cancel' ? 'destructive' : 'default'}
                      onClick={confirmAction}
                    >
                      {actionDialog.type === 'cancel' ? 'Cancel' : 'Flag'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          );
}