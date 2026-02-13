import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useSuperAdminStore } from "./store";

import {
  UserCheck,
  Search,
  MoreHorizontal,
  Shield,
  Ban,
  Trash2,
  Eye,
  Crown,
  Building2,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

export default function ClubAdmins() {
  const { 
    clubAdmins, 
    dismissClubAdmin, 
    suspendClubAdmin, 
    activateClubAdmin 
  } = useSuperAdminStore();
  console.log("ADMINS FROM STORE:", clubAdmins);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAdmin, setSelectedAdmin] = useState<string | null>(null);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: 'dismiss' | 'suspend' | 'activate' | null;
    adminId: string | null;
  }>({ open: false, type: null, adminId: null });

  const filteredAdmins = clubAdmins.filter(admin =>
    admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.clubName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeAdmins = clubAdmins.filter(a => a.status === 'active').length;
  const suspendedAdmins = clubAdmins.filter(a => a.status === 'suspended').length;

  const handleAction = (type: 'dismiss' | 'suspend' | 'activate', adminId: string) => {
    setActionDialog({ open: true, type, adminId });
  };

  const confirmAction = () => {
    if (!actionDialog.adminId || !actionDialog.type) return;

    switch (actionDialog.type) {
      case 'dismiss':
        dismissClubAdmin(actionDialog.adminId);
        break;
      case 'suspend':
        suspendClubAdmin(actionDialog.adminId);
        break;
      case 'activate':
        activateClubAdmin(actionDialog.adminId);
        break;
    }

    setActionDialog({ open: false, type: null, adminId: null });
  };

  const getActionText = () => {
    switch (actionDialog.type) {
      case 'dismiss': return 'dismiss';
      case 'suspend': return 'suspend';
      case 'activate': return 'activate';
      default: return '';
    }
  };

  const selectedAdminData = selectedAdmin ? clubAdmins.find(a => a.id === selectedAdmin) : null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <UserCheck className="h-8 w-8 text-primary" />
            Club Admins
          </h1>
          <p className="text-muted-foreground">Manage club administrators and their permissions</p>
        </div>
        <Button>
          <Crown className="h-4 w-4 mr-2" />
          Promote User
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Admins</p>
                <p className="text-2xl font-bold">{clubAdmins.length}</p>
              </div>
              <UserCheck className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold">{activeAdmins}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Suspended</p>
                <p className="text-2xl font-bold">{suspendedAdmins}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search club admins..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredAdmins.map((admin) => (
          <Card key={admin.id} className="glass-card hover:border-primary/50 transition-all group">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <UserCheck className="w-6 h-6 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold glass-title-hover truncate">{admin.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">{admin.email}</p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium">Club</p>
                <div className="flex items-center gap-2 mt-1">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground glass-title-hover">{admin.clubName}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Badge variant={admin.status === 'active' ? 'default' : 'secondary'}>
                  {admin.status === 'active' ? (
                    <CheckCircle className="h-3 w-3 mr-1" />
                  ) : (
                    <AlertTriangle className="h-3 w-3 mr-1" />
                  )}
                  {admin.status}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  Joined {new Date(admin.joinedDate).toLocaleDateString()}
                </p>
              </div>

              <div className="flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedAdmin(admin.id)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Club Admin Details</DialogTitle>
                      <DialogDescription>
                        Detailed information about {selectedAdminData?.name}
                      </DialogDescription>
                    </DialogHeader>
                    {selectedAdminData && (
                      <div className="space-y-4">
                        <div>
                          <p className="font-medium">Name</p>
                          <p className="text-muted-foreground">{selectedAdminData.name}</p>
                        </div>
                        <div>
                          <p className="font-medium">Email</p>
                          <p className="text-muted-foreground">{selectedAdminData.email}</p>
                        </div>
                        <div>
                          <p className="font-medium">Club</p>
                          <p className="text-muted-foreground">{selectedAdminData.clubName}</p>
                        </div>
                        <div>
                          <p className="font-medium">Status</p>
                          <Badge variant={selectedAdminData.status === 'active' ? 'default' : 'secondary'}>
                            {selectedAdminData.status}
                          </Badge>
                        </div>
                        <div>
                          <p className="font-medium">Joined Date</p>
                          <p className="text-muted-foreground">
                            {new Date(selectedAdminData.joinedDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>

                {admin.status === 'active' ? (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleAction('suspend', admin.id)}
                  >
                    <Ban className="h-3 w-3 mr-1" />
                    Suspend
                  </Button>
                ) : (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleAction('activate', admin.id)}
                  >
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Activate
                  </Button>
                )}

                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={() => handleAction('dismiss', admin.id)}
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Dismiss
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>
              Are you sure you want to {getActionText()} this club admin? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setActionDialog({ open: false, type: null, adminId: null })}
            >
              Cancel
            </Button>
            <Button 
              variant={actionDialog.type === 'dismiss' ? 'destructive' : 'default'}
              onClick={confirmAction}
            >
              {getActionText()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}