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
  AlertTriangle,
  FileText,
  Image,
  Download,
  Leaf
} from "lucide-react";

interface PendingEvent {
  _id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  maxParticipants: number;
  permissionDoc?: string;
  poster?: string;
  createdBy: {
    name: string;
    email: string;
  };
  club?: {
    name: string;
  };
  clubId?: {
    name: string;
    slug: string;
  };
  createdAt: string;
}

export default function Approvals() {
  const [pendingEvents, setPendingEvents] = useState<PendingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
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
    if (type === 'reject' && !rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }
    setActionDialog({ open: true, type, eventId });
  };

  const confirmAction = async () => {
    if (!actionDialog.eventId || !actionDialog.type) return;

    try {
      const status = actionDialog.type === 'approve' ? 'approved' : 'rejected';
      const payload: any = { status };
      
      if (actionDialog.type === 'reject' && rejectionReason.trim()) {
        payload.rejectionReason = rejectionReason.trim();
      }

      await api.patch(`/admin/events/${actionDialog.eventId}/status`, payload);
      
      // Refresh the list
      await fetchPendingEvents();
      
      setSelectedItem(null);
      setRejectionReason("");
      setActionDialog({ open: false, type: null, eventId: null });
    } catch (error) {
      console.error('Failed to update event status:', error);
      alert('Failed to update event status');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'plantation': return <Leaf className="w-4 h-4 text-green-600" />;
      case 'cleanliness': return <Building2 className="w-4 h-4 text-blue-600" />;
      case 'awareness': return <MessageSquare className="w-4 h-4 text-purple-600" />;
      case 'sustainability': return <Shield className="w-4 h-4 text-emerald-600" />;
      default: return <Calendar className="w-4 h-4 text-gray-600" />;
    }
  };

  const isUrgent = (date: string) => {
    const eventDate = new Date(date);
    const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return eventDate < weekFromNow;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            Event Approvals
          </h1>
          <p className="text-muted-foreground">Review and approve pending event requests</p>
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
                <p className="text-2xl font-bold">
                  {pendingEvents.filter(e => 
                    new Date(e.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                  ).length}
                </p>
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
                <p className="text-2xl font-bold">
                  {pendingEvents.filter(e => isUrgent(e.date)).length}
                </p>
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
              const urgent = isUrgent(event.date);
              
              return (
                <div key={event._id} className="space-y-3">
                  <div className={`flex items-start justify-between p-4 rounded-lg border transition-colors ${
                    urgent ? 'border-red-200 bg-red-50/50' : 'border-border hover:bg-accent/50'
                  }`}>
                    <div className="flex items-start gap-3 flex-1">
                      <div className="flex flex-col items-center gap-1">
                        {getCategoryIcon(event.category)}
                        {urgent && <AlertTriangle className="w-3 h-3 text-red-500" />}
                      </div>
                      
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-lg">{event.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {event.description}
                            </p>
                          </div>
                          
                          <div className="flex flex-col items-end gap-1">
                            <Badge variant="outline" className="text-xs">
                              {event.category}
                            </Badge>
                            {event.clubId?.name && (
                              <Badge variant="secondary" className="text-xs">
                                {event.clubId.name}
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(event.date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {event.startTime} - {event.endTime}
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {event.venue}
                          </div>
                          <div className="flex items-center gap-1">
                            <UserCheck className="w-3 h-3" />
                            Max: {event.maxParticipants}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Requested by: {event.createdBy.name}</span>
                          <span>•</span>
                          <span>{event.createdBy.email}</span>
                        </div>

                        {/* File attachments */}
                        <div className="flex gap-2">
                          {event.permissionDoc && (
                            <Badge variant="outline" className="text-xs flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              Permission Doc
                            </Badge>
                          )}
                          {event.poster && (
                            <Badge variant="outline" className="text-xs flex items-center gap-1">
                              <Image className="w-3 h-3" />
                              Poster
                            </Badge>
                          )}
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
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Rejection Reason (required for rejection)
                        </label>
                        <Textarea
                          placeholder="Provide detailed reason for rejection..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          rows={3}
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm"
                          onClick={() => handleAction('approve', event._id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Approve Event
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => handleAction('reject', event._id)}
                          disabled={!rejectionReason.trim()}
                        >
                          <XCircle className="h-3 w-3 mr-1" />
                          Reject Event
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
              Are you sure you want to {actionDialog.type} this event request?
              {actionDialog.type === 'reject' && ' The club admin will be notified with your rejection reason.'}
              {actionDialog.type === 'approve' && ' The event will become visible to students for registration.'}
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
              variant={actionDialog.type === 'reject' ? 'destructive' : 'default'}
              onClick={confirmAction}
            >
              {actionDialog.type === 'approve' ? 'Approve Event' : 'Reject Event'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}