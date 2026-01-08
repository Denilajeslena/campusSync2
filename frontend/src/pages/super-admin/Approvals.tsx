import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSuperAdminStore } from "./store";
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

export default function Approvals() {
  const { pendingRequests, approveRequest, rejectRequest } = useSuperAdminStore();
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [remarks, setRemarks] = useState("");
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'approve' | 'reject' | null;
    requestId: string | null;
  }>({ open: false, type: null, requestId: null });

  const clubRequests = pendingRequests.filter(r => r.type === 'club');
  const adminRequests = pendingRequests.filter(r => r.type === 'admin');
  const eventRequests = pendingRequests.filter(r => r.type === 'event');

  const handleAction = (type: 'approve' | 'reject', requestId: string) => {
    if (type === 'reject' && !remarks.trim()) {
      alert('Please provide remarks for rejection');
      return;
    }
    setActionDialog({ open: true, type, requestId });
  };

  const confirmAction = () => {
    if (!actionDialog.requestId || !actionDialog.type) return;

    switch (actionDialog.type) {
      case 'approve':
        approveRequest(actionDialog.requestId);
        break;
      case 'reject':
        rejectRequest(actionDialog.requestId);
        break;
    }

    setSelectedItem(null);
    setRemarks("");
    setActionDialog({ open: false, type: null, requestId: null });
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
                <p className="text-sm text-muted-foreground">Club Requests</p>
                <p className="text-2xl font-bold">{clubRequests.length}</p>
              </div>
              <Building2 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Admin Requests</p>
                <p className="text-2xl font-bold">{adminRequests.length}</p>
              </div>
              <UserCheck className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Event Requests</p>
                <p className="text-2xl font-bold">{eventRequests.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {pendingRequests.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="p-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">All Caught Up!</h3>
            <p className="text-muted-foreground">No pending approvals at the moment.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="space-y-6">
            {[
              { title: "Club Creation Requests", requests: clubRequests, icon: Building2 },
              { title: "Admin Requests", requests: adminRequests, icon: UserCheck }
            ].map(({ title, requests, icon: Icon }) => (
              <Card key={title} className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-primary" />
                    {title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {requests.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No pending {title.toLowerCase()}</p>
                    </div>
                  ) : (
                    requests.map((request) => {
                      const isSelected = selectedItem === request.id;
                      const TypeIcon = getTypeIcon(request.type);
                      return (
                        <div key={request.id} className="space-y-3">
                          <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                            <div className="flex items-center gap-3">
                              <TypeIcon className={`h-5 w-5 ${getTypeColor(request.type)}`} />
                              <div>
                                <h4 className="font-semibold">{request.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                  Requested by {request.requester} • {new Date(request.date).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedItem(isSelected ? null : request.id)}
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
                                  onClick={() => handleAction('approve', request.id)}
                                >
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Approve
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => handleAction('reject', request.id)}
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
                    })
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Event Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {eventRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No pending event requests</p>
                </div>
              ) : (
                eventRequests.map((request) => {
                  const isSelected = selectedItem === request.id;
                  return (
                    <div key={request.id} className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Calendar className="h-5 w-5 text-green-500" />
                          <div>
                            <h4 className="font-semibold">{request.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {request.requester} • {new Date(request.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setSelectedItem(isSelected ? null : request.id)}
                        >
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Review
                        </Button>
                      </div>
                      
                      {isSelected && (
                        <div className="p-4 bg-accent/30 rounded-lg space-y-3">
                          <Textarea
                            placeholder="Add remarks..."
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <Button 
                              size="sm"
                              onClick={() => handleAction('approve', request.id)}
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleAction('reject', request.id)}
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
                })
              )}
            </CardContent>
          </Card>
        </div>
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