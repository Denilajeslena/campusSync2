import { useState } from "react";
import { User, Crown, Mail, Calendar, Search, Filter, MoreHorizontal, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InviteMembers } from "@/components/InviteMembers";

export default function Members() {
  const [searchTerm, setSearchTerm] = useState("");
  
  const [members] = useState([
    {
      id: "1",
      name: "Sarah Chen",
      email: "sarah.chen@college.edu",
      role: "Club Admin",
      department: "Computer Science",
      year: "Senior",
      joinDate: "2023-09-15",
      avatar: "/api/placeholder/40/40",
      status: "active",
      eventsAttended: 18,
      lastActive: "2 hours ago"
    },
    {
      id: "2",
      name: "Alex Rivera",
      email: "alex.rivera@college.edu",
      role: "Member",
      department: "Electrical Engineering",
      year: "Junior",
      joinDate: "2023-10-22",
      avatar: "/api/placeholder/40/40",
      status: "active",
      eventsAttended: 12,
      lastActive: "1 day ago"
    },
    {
      id: "3",
      name: "Emily Johnson",
      email: "emily.johnson@college.edu",
      role: "Event Coordinator",
      department: "Information Technology",
      year: "Senior",
      joinDate: "2023-09-20",
      avatar: "/api/placeholder/40/40",
      status: "active",
      eventsAttended: 15,
      lastActive: "3 hours ago"
    },
    {
      id: "4",
      name: "Michael Brown",
      email: "michael.brown@college.edu",
      role: "Member",
      department: "Computer Science",
      year: "Sophomore",
      joinDate: "2024-01-10",
      avatar: "/api/placeholder/40/40",
      status: "active",
      eventsAttended: 8,
      lastActive: "5 hours ago"
    },
    {
      id: "5",
      name: "Jessica Davis",
      email: "jessica.davis@college.edu",
      role: "Member",
      department: "Software Engineering",
      year: "Junior",
      joinDate: "2023-11-05",
      avatar: "/api/placeholder/40/40",
      status: "active",
      eventsAttended: 10,
      lastActive: "2 days ago"
    },
    {
      id: "6",
      name: "David Wilson",
      email: "david.wilson@college.edu",
      role: "Technical Lead",
      department: "Computer Science",
      year: "Senior",
      joinDate: "2023-08-30",
      avatar: "/api/placeholder/40/40",
      status: "active",
      eventsAttended: 20,
      lastActive: "1 hour ago"
    },
    {
      id: "7",
      name: "Lisa Anderson",
      email: "lisa.anderson@college.edu",
      role: "Member",
      department: "Data Science",
      year: "Junior",
      joinDate: "2024-02-14",
      avatar: "/api/placeholder/40/40",
      status: "inactive",
      eventsAttended: 3,
      lastActive: "2 weeks ago"
    },
    {
      id: "8",
      name: "James Taylor",
      email: "james.taylor@college.edu",
      role: "Member",
      department: "Cybersecurity",
      year: "Sophomore",
      joinDate: "2024-03-01",
      avatar: "/api/placeholder/40/40",
      status: "active",
      eventsAttended: 6,
      lastActive: "4 days ago"
    }
  ]);

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Club Admin": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "Event Coordinator": return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      case "Technical Lead": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getStatusColor = (status: string) => {
    return status === "active" 
      ? "bg-green-500/10 text-green-500 border-green-500/20"
      : "bg-gray-500/10 text-gray-500 border-gray-500/20";
  };

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeMembers = members.filter(m => m.status === "active").length;
  const totalEvents = members.reduce((sum, m) => sum + m.eventsAttended, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Members</h1>
          <p className="text-muted-foreground text-sm lg:text-base">Manage your club members and their roles</p>
        </div>
        <Button className="gap-2 self-start sm:self-auto">
          <UserPlus className="w-4 h-4" />
          Invite Members
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-xl lg:text-2xl font-bold text-foreground">{members.length}</p>
              </div>
              <div className="bg-blue-500/10 p-2 rounded-lg">
                <User className="w-4 h-4 lg:w-5 lg:h-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="glass-card border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Members</p>
                <p className="text-xl lg:text-2xl font-bold text-foreground">{activeMembers}</p>
              </div>
              <div className="bg-green-500/10 p-2 rounded-lg">
                <User className="w-4 h-4 lg:w-5 lg:h-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Attendance</p>
                <p className="text-xl lg:text-2xl font-bold text-foreground">{totalEvents}</p>
              </div>
              <div className="bg-purple-500/10 p-2 rounded-lg">
                <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Participation</p>
                <p className="text-xl lg:text-2xl font-bold text-foreground">{Math.round(totalEvents / members.length)}</p>
              </div>
              <div className="bg-yellow-500/10 p-2 rounded-lg">
                <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative w-full sm:flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" className="gap-2 self-start sm:self-auto">
          <Filter className="w-4 h-4" />
          Filter
        </Button>
      </div>

      {/* Invite Members Section */}
      <InviteMembers clubName="Tech Innovators" clubId="c1" />

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
        {filteredMembers.map((member) => (
          <Card key={member.id} className="glass-card border-border/50 hover:border-primary/50 transition-all duration-300 group">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-accent rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 lg:w-6 lg:h-6 text-accent-foreground" />
                    </div>
                    {member.role === "Club Admin" && (
                      <Crown className="absolute -top-1 -right-1 w-3 h-3 lg:w-4 lg:h-4 text-yellow-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm lg:text-base truncate">
                      {member.name}
                    </h3>
                    <p className="text-xs lg:text-sm text-muted-foreground truncate">{member.department}</p>
                  </div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-accent rounded flex-shrink-0">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Member Info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="w-3 h-3" />
                  <span className="truncate">{member.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  <span>Joined {new Date(member.joinDate).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={getRoleColor(member.role)} className="text-xs">
                  {member.role}
                </Badge>
                <Badge className={getStatusColor(member.status)} className="text-xs">
                  {member.status}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {member.year}
                </Badge>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/50">
                <div className="text-center">
                  <p className="text-base lg:text-lg font-bold text-foreground">{member.eventsAttended}</p>
                  <p className="text-xs text-muted-foreground">Events Attended</p>
                </div>
                <div className="text-center">
                  <p className="text-xs lg:text-sm font-medium text-foreground">{member.lastActive}</p>
                  <p className="text-xs text-muted-foreground">Last Active</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="text-center py-12">
          <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No members found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria</p>
        </div>
      )}
    </div>
  );
}