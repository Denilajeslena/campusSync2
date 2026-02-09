import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useSuperAdminStore } from "./store";
import {
  Building2,
  Search,
  Filter,
  Eye,
  Ban,
  CheckCircle,
  AlertTriangle,
  Users,
  Calendar,
  Crown,
  Settings
} from "lucide-react";

export default function SuperAdminClubs() {
  const { clubs, suspendClub, activateClub } = useSuperAdminStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClub, setSelectedClub] = useState<string | null>(null);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'suspend' | 'activate' | null;
    clubId: string | null;
  }>({ open: false, type: null, clubId: null });

  const filteredClubs = clubs.filter(club =>
    club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    club.adminName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    club.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeClubs = clubs.filter(c => c.status === 'active').length;
  // const suspendedClubs = clubs.filter(c => c.status === 'suspended').length;
  const totalMembers = clubs.reduce((sum, club) => sum + club.memberCount, 0);
  const totalEvents = clubs.reduce((sum, club) => sum + club.eventCount, 0);

  const handleAction = (type: 'suspend' | 'activate', clubId: string) => {
    setActionDialog({ open: true, type, clubId });
  };

  const confirmAction = () => {
    if (!actionDialog.clubId || !actionDialog.type) return;

    switch (actionDialog.type) {
      case 'suspend':
        suspendClub(actionDialog.clubId);
        break;
      case 'activate':
        activateClub(actionDialog.clubId);
        break;
    }

    setActionDialog({ open: false, type: null, clubId: null });
  };

  const selectedClubData = selectedClub ? clubs.find(c => c.id === selectedClub) : null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            Club Management
          </h1>
          <p className="text-muted-foreground">Oversee all campus clubs and organizations</p>
        </div>
        <Button>
          <Crown className="h-4 w-4 mr-2" />
          Create Club
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Clubs</p>
                <p className="text-2xl font-bold">{clubs.length}</p>
              </div>
              <Building2 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold">{activeClubs}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold">{totalMembers}</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Events</p>
                <p className="text-2xl font-bold">{totalEvents}</p>
              </div>
              <Calendar className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search clubs..."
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

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {Array.isArray(filteredClubs) && filteredClubs.length > 0 ? (
          filteredClubs.map((club) => (
            <Card key={club.id} className="glass-card hover:border-primary/50 transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{club.name}</h3>
                      <p className="text-sm text-muted-foreground">{club.adminName}</p>
                    </div>
                  </div>
                  <Badge variant={club.status === 'active' ? 'default' : 'secondary'}>
                    {club.status === 'active' ? (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    ) : (
                      <AlertTriangle className="h-3 w-3 mr-1" />
                    )}
                    {club.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{club.description}</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-2 rounded-lg bg-accent/30">
                    <p className="text-lg font-bold">{club.memberCount}</p>
                    <p className="text-xs text-muted-foreground">Members</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-accent/30">
                    <p className="text-lg font-bold">{club.eventCount}</p>
                    <p className="text-xs text-muted-foreground">Events</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Created {new Date(club.createdDate).toLocaleDateString()}
                </p>
                <div className="flex gap-2">
                  <Dialog>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedClub(club.id)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Club Details</DialogTitle>
                        <DialogDescription>
                          Detailed information about {selectedClubData?.name}
                        </DialogDescription>
                      </DialogHeader>
                      {selectedClubData && (
                        <div className="space-y-4">
                          <div>
                            <p className="font-medium">Club Name</p>
                            <p className="text-muted-foreground">{selectedClubData.name}</p>
                          </div>
                          <div>
                            <p className="font-medium">Description</p>
                            <p className="text-muted-foreground">{selectedClubData.description}</p>
                          </div>
                          <div>
                            <p className="font-medium">Admin</p>
                            <p className="text-muted-foreground">{selectedClubData.adminName} ({selectedClubData.adminEmail})</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="font-medium">Members</p>
                              <p className="text-muted-foreground">{selectedClubData.memberCount}</p>
                            </div>
                            <div>
                              <p className="font-medium">Events</p>
                              <p className="text-muted-foreground">{selectedClubData.eventCount}</p>
                            </div>
                          </div>
                          <div>
                            <p className="font-medium">Status</p>
                            <Badge variant={selectedClubData.status === 'active' ? 'default' : 'secondary'}>
                              {selectedClubData.status}
                            </Badge>
                          </div>
                          <div>
                            <p className="font-medium">Created Date</p>
                            <p className="text-muted-foreground">
                              {new Date(selectedClubData.createdDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                  {club.status === 'active' ? (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleAction('suspend', club.id)}
                    >
                      <Ban className="h-3 w-3 mr-1" />
                      Suspend
                    </Button>
                  ) : (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleAction('activate', club.id)}
                    >
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Activate
                    </Button>
                  )}
                  <Button size="sm" variant="outline">
                    <Settings className="h-3 w-3 mr-1" />
                    Manage
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center text-muted-foreground py-12">
            <p className="text-lg font-semibold mb-2">No clubs found</p>
            <p>There are currently no clubs to display.</p>
          </div>
        )}
      </div>

      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>
              Are you sure you want to {actionDialog.type} this club? 
              {actionDialog.type === 'suspend' && ' This will prevent the club from creating new events and activities.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setActionDialog({ open: false, type: null, clubId: null })}
            >
              Cancel
            </Button>
            <Button 
              variant={actionDialog.type === 'suspend' ? 'destructive' : 'default'}
              onClick={confirmAction}
            >
              {actionDialog.type === 'suspend' ? 'Suspend' : 'Activate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}