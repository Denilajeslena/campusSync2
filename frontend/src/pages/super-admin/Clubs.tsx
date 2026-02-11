import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Settings,
} from "lucide-react";

export default function SuperAdminClubs() {
  const { clubs, suspendClub, activateClub } = useSuperAdminStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClub, setSelectedClub] = useState<string | null>(null);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    type: "suspend" | "activate" | null;
    clubId: string | null;
  }>({ open: false, type: null, clubId: null });

  const filteredClubs = clubs.filter(
    (club) =>
      club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      club.adminName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      club.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeClubs = clubs.filter((c) => c.status === "active").length;
  const totalMembers = clubs.reduce(
    (sum, club) => sum + club.memberCount,
    0
  );
  const totalEvents = clubs.reduce(
    (sum, club) => sum + club.eventCount,
    0
  );

  const selectedClubData = selectedClub
    ? clubs.find((c) => c.id === selectedClub)
    : null;

  const handleAction = (
    type: "suspend" | "activate",
    clubId: string
  ) => {
    setActionDialog({ open: true, type, clubId });
  };

  const confirmAction = () => {
    if (!actionDialog.clubId || !actionDialog.type) return;

    if (actionDialog.type === "suspend") {
      suspendClub(actionDialog.clubId);
    } else {
      activateClub(actionDialog.clubId);
    }

    setActionDialog({ open: false, type: null, clubId: null });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            Club Management
          </h1>
          <p className="text-muted-foreground">
            Oversee all campus clubs and organizations
          </p>
        </div>
        <Button>
          <Crown className="h-4 w-4 mr-2" />
          Create Club
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Total Clubs" value={clubs.length} icon={<Building2 />} />
        <StatCard label="Active" value={activeClubs} icon={<CheckCircle />} />
        <StatCard label="Total Members" value={totalMembers} icon={<Users />} />
        <StatCard label="Total Events" value={totalEvents} icon={<Calendar />} />
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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

      {/* Clubs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredClubs.length > 0 ? (
          filteredClubs.map((club) => (
            <Card
              key={club.id}
              className="glass-card transition-all hover:border-primary/50"
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">
                        {club.name}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {club.adminName}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      club.status === "active"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {club.status === "active" ? (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    ) : (
                      <AlertTriangle className="h-3 w-3 mr-1" />
                    )}
                    {club.status}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {club.description}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <MiniStat label="Members" value={club.memberCount} />
                  <MiniStat label="Events" value={club.eventCount} />
                </div>

                <p className="text-xs text-muted-foreground">
                  Created{" "}
                  {new Date(club.createdDate).toLocaleDateString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedClub(club.id)}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>

                  {club.status === "active" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleAction("suspend", club.id)
                      }
                    >
                      <Ban className="h-3 w-3 mr-1" />
                      Suspend
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleAction("activate", club.id)
                      }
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
          <div className="col-span-full py-12 text-center text-muted-foreground">
            <p className="text-lg font-semibold mb-2">No clubs found</p>
            <p>There are currently no clubs to display.</p>
          </div>
        )}
      </div>

      {/* View Dialog */}
      <Dialog open={!!selectedClub} onOpenChange={() => setSelectedClub(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Club Details</DialogTitle>
            <DialogDescription>
              Detailed information about {selectedClubData?.name}
            </DialogDescription>
          </DialogHeader>

          {selectedClubData && (
            <div className="space-y-4">
              <Detail label="Club Name" value={selectedClubData.name} />
              <Detail
                label="Description"
                value={selectedClubData.description}
              />
              <Detail
                label="Admin"
                value={`${selectedClubData.adminName} (${selectedClubData.adminEmail})`}
              />
              <Detail
                label="Members"
                value={selectedClubData.memberCount}
              />
              <Detail
                label="Events"
                value={selectedClubData.eventCount}
              />
              <Detail
                label="Status"
                value={
                  <Badge
                    variant={
                      selectedClubData.status === "active"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {selectedClubData.status}
                  </Badge>
                }
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Action Dialog */}
      <Dialog
        open={actionDialog.open}
        onOpenChange={(open) =>
          setActionDialog({ ...actionDialog, open })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>
              Are you sure you want to {actionDialog.type} this
              club?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setActionDialog({
                  open: false,
                  type: null,
                  clubId: null,
                })
              }
            >
              Cancel
            </Button>
            <Button
              variant={
                actionDialog.type === "suspend"
                  ? "destructive"
                  : "default"
              }
              onClick={confirmAction}
            >
              {actionDialog.type === "suspend"
                ? "Suspend"
                : "Activate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Card className="glass-card">
      <CardContent className="p-4 flex justify-between items-center">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <div className="h-8 w-8 text-primary">{icon}</div>
      </CardContent>
    </Card>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center p-2 rounded-lg bg-accent/30">
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="font-medium">{label}</p>
      <div className="text-muted-foreground">{value}</div>
    </div>
  );
}
