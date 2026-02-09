import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/authStore";
import { 
  Users, UserCheck, Shield, UserPlus, Search, Mail, 
  MoreVertical, Crown, Calendar, Activity, Clock,
  Eye, Settings, Trash2, Plus
} from "lucide-react";

// Mock data - will be club-specific
const getMockMembers = (clubSlug: string) => {
  if (clubSlug === 'music') {
    return [
      {
        _id: "member_1",
        name: "Arjun",
        email: "arjun@college.edu",
        role: "admin",
        joinedDate: "2023-08-20",
        lastActive: "2024-01-15",
        activityStatus: "active",
        eventsAttended: 15,
        avatar: "A",
        tags: ["🔥 Core Member", "🎵 Performer"]
      },
      {
        _id: "member_2", 
        name: "Priya",
        email: "priya@college.edu",
        role: "admin",
        joinedDate: "2023-09-05",
        lastActive: "2024-01-14",
        activityStatus: "active",
        eventsAttended: 13,
        avatar: "P",
        tags: ["🔥 Core Member", "🎤 Vocalist"]
      },
      {
        _id: "member_3",
        name: "Rohan",
        email: "rohan@college.edu", 
        role: "member",
        joinedDate: "2023-09-15",
        lastActive: "2024-01-13",
        activityStatus: "active",
        eventsAttended: 8,
        avatar: "R",
        tags: ["🎵 Performer"]
      },
      {
        _id: "member_4",
        name: "Ananya",
        email: "ananya@college.edu",
        role: "member",
        joinedDate: "2023-10-10",
        lastActive: "2024-01-12",
        activityStatus: "active", 
        eventsAttended: 7,
        avatar: "A",
        tags: ["🎹 Instrumentalist"]
      },
      {
        _id: "member_5",
        name: "Kavya",
        email: "kavya@college.edu",
        role: "member",
        joinedDate: "2023-10-25",
        lastActive: "2024-01-11",
        activityStatus: "active",
        eventsAttended: 6,
        avatar: "K",
        tags: ["🎵 Performer"]
      }
    ];
  } else {
    return [
      {
        _id: "member_1",
        name: "Arjun",
        email: "arjun@college.edu",
        role: "admin",
        joinedDate: "2023-08-20",
        lastActive: "2024-01-15",
        activityStatus: "active",
        eventsAttended: 15,
        avatar: "A",
        tags: ["🔥 Core Member", "🌱 Plantation Lead"]
      },
      {
        _id: "member_2", 
        name: "Priya",
        email: "priya@college.edu",
        role: "admin",
        joinedDate: "2023-09-05",
        lastActive: "2024-01-14",
        activityStatus: "active",
        eventsAttended: 13,
        avatar: "P",
        tags: ["🔥 Core Member", "♻️ Sustainability"]
      },
      {
        _id: "member_3",
        name: "Rohan",
        email: "rohan@college.edu", 
        role: "member",
        joinedDate: "2023-09-15",
        lastActive: "2024-01-13",
        activityStatus: "active",
        eventsAttended: 8,
        avatar: "R",
        tags: ["🌳 Tree Planter"]
      },
      {
        _id: "member_4",
        name: "Ananya",
        email: "ananya@college.edu",
        role: "member",
        joinedDate: "2023-10-10",
        lastActive: "2024-01-12",
        activityStatus: "active", 
        eventsAttended: 7,
        avatar: "A",
        tags: ["🧹 Cleanliness"]
      },
      {
        _id: "member_5",
        name: "Kavya",
        email: "kavya@college.edu",
        role: "member",
        joinedDate: "2023-10-25",
        lastActive: "2024-01-11",
        activityStatus: "active",
        eventsAttended: 6,
        avatar: "K",
        tags: ["🌿 Eco Warrior"]
      }
    ];
  }
};

// Enhanced stat card matching existing design
function MemberStatCard({ 
  title, value, icon, subtext, delay = 0 
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  subtext?: string;
  delay?: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  
  useState(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  });

  return (
    <Card className={`transition-all duration-700 hover:scale-105 hover:shadow-lg ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
    }`}>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-2">{title}</p>
          <p className="text-3xl font-bold text-foreground mb-2">{value}</p>
          {subtext && <p className="text-sm text-muted-foreground">{subtext}</p>}
        </div>
        <div className="p-3 bg-muted rounded-full">
          <div className="text-muted-foreground">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function NatureClubMembers() {
  const clubSlug = useAuthStore(state => state.clubSlug) || 'nature';
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [members, setMembers] = useState(getMockMembers(clubSlug));
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMemberPanel, setShowMemberPanel] = useState(false);

  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchesSearch = 
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase());
      
      const matchesRole = roleFilter === "all" || member.role === roleFilter;
      const matchesStatus = statusFilter === "all" || member.activityStatus === statusFilter;
      
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [members, search, roleFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = members.length;
    const active = members.filter(m => m.activityStatus === 'active').length;
    const admins = members.filter(m => m.role === 'admin').length;
    const newThisMonth = members.filter(m => 
      new Date(m.joinedDate).getMonth() === new Date().getMonth() &&
      new Date(m.joinedDate).getFullYear() === new Date().getFullYear()
    ).length;
    
    return { total, active, admins, newThisMonth };
  }, [members]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'inactive': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'on-leave': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Activity className="w-3 h-3" />;
      case 'inactive': return <Clock className="w-3 h-3" />;
      case 'on-leave': return <Calendar className="w-3 h-3" />;
      default: return null;
    }
  };

  const handleInviteMember = () => {
    const email = prompt('Enter email address to invite:');
    const role = confirm('Make this person an admin?') ? 'admin' : 'member';
    
    if (email) {
      const newMember = {
        _id: `member_${Date.now()}`,
        name: email.split('@')[0],
        email: email,
        role: role,
        joinedDate: new Date().toISOString().split('T')[0],
        lastActive: new Date().toISOString().split('T')[0],
        activityStatus: 'active',
        eventsAttended: 0,
        avatar: email.charAt(0).toUpperCase()
      };
      
      setMembers([...members, newMember]);
      alert(`Invitation sent to ${email}`);
    }
  };

  const handleChangeRole = (memberId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'member' : 'admin';
    const confirmed = confirm(`Change role to ${newRole}?`);
    
    if (confirmed) {
      setMembers(members.map(member => 
        member._id === memberId ? { ...member, role: newRole } : member
      ));
      alert(`Role changed to ${newRole}`);
    }
  };

  const handleRemoveMember = (memberId: string, memberName: string) => {
    const confirmed = confirm(`Remove ${memberName} from the club?`);
    
    if (confirmed) {
      setMembers(members.filter(member => member._id !== memberId));
      alert(`${memberName} has been removed from the club`);
    }
  };

  const handleViewProfile = (member: any) => {
    setSelectedMember(member);
    setShowMemberPanel(true);
  };

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {clubSlug === 'music' ? 'Music' : 'Nature'} Club Members
          </h1>
          <p className="text-muted-foreground">
            Manage club members and track activity
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleInviteMember}>
            <UserPlus className="w-4 h-4 mr-2" />
            Invite Members
          </Button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MemberStatCard
          title="Total Members"
          value={stats.total}
          icon={<Users className="w-6 h-6" />}
          subtext="+3 this week"
          delay={100}
        />
        <MemberStatCard
          title="Active Members"
          value={stats.active}
          icon={<UserCheck className="w-6 h-6" />}
          subtext={`${Math.round((stats.active/stats.total)*100)}% of total • Event in last 14 days`}
          delay={200}
        />
        <MemberStatCard
          title="Admins"
          value={stats.admins}
          icon={<Shield className="w-6 h-6" />}
          subtext="Club leadership"
          delay={300}
        />
        <MemberStatCard
          title="New This Month"
          value={stats.newThisMonth}
          icon={<Plus className="w-6 h-6" />}
          subtext={stats.newThisMonth === 0 ? "No new members yet" : "Recent joins"}
          delay={400}
        />
      </div>

      {/* FILTERS */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search members..."
                className="pl-9 pr-4 py-2 w-full rounded-lg bg-muted border border-border text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Admins</option>
              <option value="member">Members</option>
            </select>

            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active (Event in last 14 days)</option>
              <option value="inactive">Inactive (No events in 60+ days)</option>
            </select>

            <div className="text-sm text-muted-foreground flex items-center">
              Showing {filteredMembers.length} of {members.length} members
            </div>
          </div>
        </CardContent>
      </Card>

      {/* MEMBERS LIST */}
      <Card>
        <CardHeader>
          <CardTitle>Club Members ({filteredMembers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredMembers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No members found matching your filters
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center border">
                      <span className="text-xs font-bold text-foreground">
                        {member.avatar}
                      </span>
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{member.name}</h3>
                        {member.role === 'admin' && (
                          <Badge variant="secondary" className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">
                            <Crown className="w-3 h-3 mr-1" />
                            Club Lead
                          </Badge>
                        )}
                        {member.tags && member.tags.map((tag, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {member.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Joined {new Date(member.joinedDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span>Last active: {new Date(member.lastActive).toLocaleDateString()}</span>
                          <span>{member.eventsAttended} events attended</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right mr-2">
                      <Badge className={`${getStatusColor(member.activityStatus)} flex items-center gap-1`}>
                        {getStatusIcon(member.activityStatus)}
                        {member.activityStatus.charAt(0).toUpperCase() + member.activityStatus.slice(1)}
                      </Badge>
                      {member.activityStatus === 'active' && (
                        <p className="text-xs text-muted-foreground mt-1">Event in last 14 days</p>
                      )}
                      {member.activityStatus === 'inactive' && (
                        <p className="text-xs text-muted-foreground mt-1">No events in 60+ days</p>
                      )}
                    </div>
                    
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleViewProfile(member)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleChangeRole(member._id, member.role)}>
                        <Settings className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleRemoveMember(member._id, member.name)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* MEMBER DETAIL PANEL */}
      {showMemberPanel && selectedMember && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => setShowMemberPanel(false)}>
          <div className="bg-background rounded-lg shadow-xl max-w-md w-full mx-4 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold">Member Details</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowMemberPanel(false)}>
                ✕
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center border-2">
                  <span className="text-lg font-bold">{selectedMember.avatar}</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold">{selectedMember.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedMember.email}</p>
                </div>
              </div>

              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Role</span>
                  <span className="font-medium">{selectedMember.role === 'admin' ? 'Club Lead' : 'Member'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Events Attended</span>
                  <span className="font-medium">{selectedMember.eventsAttended}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Active</span>
                  <span className="font-medium">{new Date(selectedMember.lastActive).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Joined Date</span>
                  <span className="font-medium">{new Date(selectedMember.joinedDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Status</span>
                  <Badge className={getStatusColor(selectedMember.activityStatus)}>
                    {selectedMember.activityStatus.charAt(0).toUpperCase() + selectedMember.activityStatus.slice(1)}
                  </Badge>
                </div>
                {selectedMember.tags && selectedMember.tags.length > 0 && (
                  <div>
                    <span className="text-muted-foreground block mb-2">Tags</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedMember.tags.map((tag: string, idx: number) => (
                        <Badge key={idx} variant="outline">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t pt-4">
                <Button className="w-full" onClick={() => setShowMemberPanel(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}