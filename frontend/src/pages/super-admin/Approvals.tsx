import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  Building2,
  Calendar,
  UserCheck,
  AlertTriangle
} from "lucide-react";

interface PendingEvent {
  _id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  capacity: number;
  createdBy: {
    name: string;
    email: string;
  };
  club?: {
    name: string;
  };
  createdAt: string;
}

export default function Approvals() {
  const [pendingEvents, setPendingEvents] = useState<PendingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [remarks, setRemarks] = useState("");
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'approve' | 'reject' | null;
    eventId: string | null;
  }>({ open: false, type: null, eventId: null });

  useEffect(() => {
    fetchPendingEvents();
  }, []);

  const fetchPendingEvents = async () => {
    try {
      const response = await api.get('/admin/events/pending');
      setPendingEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch pending events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (type: 'approve' | 'reject', eventId: string) => {
    if (type === 'reject' && !remarks.trim()) {
      alert('Please provide remarks for rejection');
      return;
    }
    setActionDialog({ open: true, type, eventId });
  };

  const confirmAction = async () => {
    if (!actionDialog.eventId || !actionDialog.type) return;

    try {
      const status = actionDialog.type === 'approve' ? 'approved' : 'rejected';
      await api.patch(`/admin/events/${actionDialog.eventId}/status`, { status });
      
      // Refresh the list
      await fetchPendingEvents();
      
      setSelectedItem(null);
      setRemarks("");
      setActionDialog({ open: false, type: null, eventId: null });
    } catch (error) {
      console.error('Failed to update event status:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'club': return Building2;
      case 'admin': return UserCheck;
      case 'event': return Calendar;
      default: return Shield;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'club': return 'text-blue-500';
      case 'admin': return 'text-purple-500';
      case 'event': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            Approvals & Moderation
          </h1>
          <p className="text-muted-foreground">Review and approve pending requests</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Events</p>
                <p className="text-2xl font-bold">{pendingEvents.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{pendingEvents.filter(e => new Date(e.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Urgent</p>
                <p className="text-2xl font-bold">{pendingEvents.filter(e => new Date(e.date) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <Card className="glass-card">
          <CardContent className="p-12 text-center">
            <Clock className="h-16 w-16 text-primary mx-auto mb-4 animate-spin" />
            <h3 className="text-lg font-semibold mb-2">Loading...</h3>
            <p className="text-muted-foreground">Fetching pending events...</p>
          </CardContent>
        </Card>
      ) : pendingEvents.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="p-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">All Caught Up!</h3>
            <p className="text-muted-foreground">No pending event approvals at the moment.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Pending Event Approvals ({pendingEvents.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingEvents.map((event) => {
              const isSelected = selectedItem === event._id;
              return (
                <div key={event._id} className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-green-500" />
                      <div className="flex-1">
                        <h4 className="font-semibold">{event.title}</h4>
                        <p className="text-sm text-muted-foreground mb-1">
                          {event.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>By: {event.createdBy.name}</span>
                          <span>Date: {new Date(event.date).toLocaleDateString()}</span>
                          <span>Location: {event.location}</span>
                          <Badge variant="outline">{event.category}</Badge>
                        </div>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedItem(isSelected ? null : event._id)}
                    >
                      <MessageSquare className="h-3 w-3 mr-1" />
                      Review
                    </Button>
                  </div>
                  
                  {isSelected && (
                    <div className="p-4 bg-accent/30 rounded-lg space-y-3">
                      <Textarea
                        placeholder="Add remarks (optional for approval, required for rejection)..."
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button 
                          size="sm"
                          onClick={() => handleAction('approve', event._id)}
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => handleAction('reject', event._id)}
                          disabled={!remarks.trim()}
                        >
                          <XCircle className="h-3 w-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>
              Are you sure you want to {actionDialog.type} this request?
              {actionDialog.type === 'reject' && ' This action will notify the requester with your remarks.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setActionDialog({ open: false, type: null, requestId: null })}
            >
              Cancel
            </Button>
            <Button 
              variant={actionDialog.type === 'reject' ? 'destructive' : 'default'}
              onClick={confirmAction}
            >
              {actionDialog.type === 'approve' ? 'Approve' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}