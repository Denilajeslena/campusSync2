import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/authStore";
import { api } from "@/lib/api";
import { Users, UserCheck, Search, Mail, Calendar, Hash, Phone, Plus, ChevronDown, ChevronUp } from "lucide-react";

interface ApprovedStudent {
  _id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  department?: string;
  year?: string;
  yearOfStudy?: string;
  registerNumber?: string;
  phoneNumber?: string;
  status: "approved" | "pending" | "rejected";
  createdAt: string;
  approvedAt?: string | null;
  residencyType?: string;
  hostelName?: string;
  roomNumber?: string;
  wardenName?: string;
  wardenPhone?: string;
  busNumber?: string;
  busTime?: string;
  talents?: string[];
  fieldOfInterest?: string[];
  spiritualCommitment?: string;
}

type SortField = "name" | "email" | "department" | "year" | "approvedAt" | "createdAt";
type SortDirection = "asc" | "desc";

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

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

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

export default function MusicClubMembers() {
  const clubSlug = useAuthStore((state) => state.clubSlug) || "music";
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("approvedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [members, setMembers] = useState<ApprovedStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchApprovedStudents = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get("/admin/registrations?status=approved");
        const rows = Array.isArray(response.data) ? response.data : [];
        setMembers(rows);
      } catch (err: any) {
        console.error("[MEMBERS] failed to fetch approved students:", err);
        setMembers([]);
        setError(err.response?.data?.error || err.response?.data?.message || "Failed to load approved students");
      } finally {
        setLoading(false);
      }
    };

    fetchApprovedStudents();
  }, []);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();

    const output = members.filter((member) => {
      const fullName = `${member.firstName || ""} ${member.lastName || ""}`.trim() || member.name || "";
      const department = member.department || "Unknown";
      const year = member.year || member.yearOfStudy || "Unknown";

      const matchesSearch =
        !q ||
        fullName.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        (member.registerNumber || "").toLowerCase().includes(q);

      const matchesDepartment = departmentFilter === "all" || department === departmentFilter;
      const matchesYear = yearFilter === "all" || year === yearFilter;

      return matchesSearch && matchesDepartment && matchesYear;
    });

    output.sort((a, b) => {
      const aName = `${a.firstName || ""} ${a.lastName || ""}`.trim() || a.name || "";
      const bName = `${b.firstName || ""} ${b.lastName || ""}`.trim() || b.name || "";

      const aYear = a.year || a.yearOfStudy || "";
      const bYear = b.year || b.yearOfStudy || "";

      const aApprovedAt = new Date(a.approvedAt || a.createdAt).getTime();
      const bApprovedAt = new Date(b.approvedAt || b.createdAt).getTime();
      const aCreatedAt = new Date(a.createdAt).getTime();
      const bCreatedAt = new Date(b.createdAt).getTime();

      let value = 0;
      if (sortField === "name") value = aName.localeCompare(bName);
      if (sortField === "email") value = a.email.localeCompare(b.email);
      if (sortField === "department") value = (a.department || "").localeCompare(b.department || "");
      if (sortField === "year") value = aYear.localeCompare(bYear);
      if (sortField === "approvedAt") value = aApprovedAt - bApprovedAt;
      if (sortField === "createdAt") value = aCreatedAt - bCreatedAt;

      return sortDirection === "asc" ? value : -value;
    });

    return output;
  }, [members, search, departmentFilter, yearFilter, sortField, sortDirection]);

  const stats = useMemo(() => {
    const total = members.length;
    const withDepartment = members.filter((m) => !!m.department).length;
    const withPhone = members.filter((m) => !!m.phoneNumber).length;
    const newThisMonth = members.filter((m) =>
      new Date(m.approvedAt || m.createdAt).getMonth() === new Date().getMonth() &&
      new Date(m.approvedAt || m.createdAt).getFullYear() === new Date().getFullYear()
    ).length;

    return { total, withDepartment, withPhone, newThisMonth };
  }, [members]);

  const departments = useMemo(() => [...new Set(members.map((m) => m.department || "Unknown"))], [members]);
  const years = useMemo(() => [...new Set(members.map((m) => m.year || m.yearOfStudy || "Unknown"))], [members]);

  const getName = (member: ApprovedStudent) => {
    const full = `${member.firstName || ""} ${member.lastName || ""}`.trim();
    return full || member.name || "Unknown Student";
  };

  const toggleProfile = (memberId: string) => {
    setExpandedMembers((prev) => {
      const next = new Set(prev);
      if (next.has(memberId)) {
        next.delete(memberId);
      } else {
        next.add(memberId);
      }
      return next;
    });
  };

  if (loading) {
    return <div className="py-10 text-center text-muted-foreground">Loading approved students...</div>;
  }

  if (error) {
    return <div className="py-10 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {clubSlug ? `${clubSlug.charAt(0).toUpperCase()}${clubSlug.slice(1)} Club Members` : "Club Members"}
          </h1>
          <p className="text-muted-foreground">
            Approved student members from live database
          </p>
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
          title="With Department"
          value={stats.withDepartment}
          icon={<UserCheck className="w-6 h-6" />}
          subtext="Profile completion"
          delay={200}
        />
        <MemberStatCard
          title="With Phone"
          value={stats.withPhone}
          icon={<Phone className="w-6 h-6" />}
          subtext="Contact-ready"
          delay={300}
        />
        <MemberStatCard
          title="New This Month"
          value={stats.newThisMonth}
          icon={<Plus className="w-6 h-6" />}
          subtext={stats.newThisMonth === 0 ? "No newly approved students" : "Recently approved"}
          delay={400}
        />
      </div>

      {/* FILTERS */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search name/email/reg no..."
                className="pl-9 pr-4 py-2 w-full rounded-lg bg-muted border border-border text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>

            <select
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="all">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>

            <select className="px-3 py-2 rounded-lg bg-muted border border-border text-sm" value={sortField} onChange={(e) => setSortField(e.target.value as SortField)}>
              <option value="approvedAt">Sort by Approved Date</option>
              <option value="createdAt">Sort by Registered Date</option>
              <option value="name">Sort by Name</option>
              <option value="email">Sort by Email</option>
              <option value="department">Sort by Department</option>
              <option value="year">Sort by Year</option>
            </select>

            <select className="px-3 py-2 rounded-lg bg-muted border border-border text-sm" value={sortDirection} onChange={(e) => setSortDirection(e.target.value as SortDirection)}>
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>

            <div className="text-sm text-muted-foreground flex items-center lg:col-span-2">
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
                  className="p-4 border border-border rounded-lg hover:bg-muted/40 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center border">
                      <span className="text-xs font-bold text-foreground">
                        {getName(member).charAt(0).toUpperCase()}
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{getName(member)}</h3>
                        <Badge variant="outline" className="text-xs">Approved</Badge>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-xs h-8 px-2"
                          onClick={() => toggleProfile(member._id)}
                        >
                          {expandedMembers.has(member._id) ? "Hide Full Profile" : "View Full Profile"}
                          {expandedMembers.has(member._id) ? (
                            <ChevronUp className="w-4 h-4 ml-1" />
                          ) : (
                            <ChevronDown className="w-4 h-4 ml-1" />
                          )}
                        </Button>
                      </div>

                      <div className="text-sm text-muted-foreground space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Mail className="w-3 h-3 shrink-0" />
                            <span className="truncate">{member.email}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 shrink-0" />
                            Approved {new Date(member.approvedAt || member.createdAt).toLocaleDateString()}
                          </span>
                          {(member.phoneNumber || "") && (
                            <span className="inline-flex items-center gap-1.5">
                              <Phone className="w-3 h-3 shrink-0" />
                              {member.phoneNumber}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary" className="text-xs">{member.department || "Unknown"}</Badge>
                          <Badge variant="secondary" className="text-xs">{member.year || member.yearOfStudy || "Unknown"}</Badge>
                          {(member.registerNumber || "") && (
                            <Badge variant="outline" className="text-xs inline-flex items-center gap-1">
                              <Hash className="w-3 h-3" />
                              {member.registerNumber}
                            </Badge>
                          )}
                          {member.residencyType && (
                            <Badge variant="outline" className="text-xs capitalize">
                              {member.residencyType.replace("_", " ")}
                            </Badge>
                          )}
                        </div>

                        {expandedMembers.has(member._id) && (
                          <div className="pt-3 border-t border-border/60 grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <p className="text-xs font-semibold uppercase tracking-wide text-foreground/80">Residence & Transport</p>
                              <div className="rounded-md border border-border/70 bg-muted/40 p-3 space-y-2">
                                {member.hostelName && (
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="text-xs uppercase tracking-wide">Hostel</span>
                                    <span className="text-foreground text-right">
                                      {member.hostelName} {member.roomNumber ? `(${member.roomNumber})` : ""}
                                    </span>
                                  </div>
                                )}
                                {member.wardenName && (
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="text-xs uppercase tracking-wide">Warden</span>
                                    <span className="text-foreground text-right">{member.wardenName}</span>
                                  </div>
                                )}
                                {member.wardenPhone && (
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="text-xs uppercase tracking-wide">Warden Phone</span>
                                    <span className="text-foreground text-right">{member.wardenPhone}</span>
                                  </div>
                                )}
                                {member.busNumber && (
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="text-xs uppercase tracking-wide">Bus</span>
                                    <span className="text-foreground text-right">{member.busNumber}</span>
                                  </div>
                                )}
                                {member.busTime && (
                                  <div className="flex items-start justify-between gap-3">
                                    <span className="text-xs uppercase tracking-wide">Bus Time</span>
                                    <span className="text-foreground text-right">{member.busTime}</span>
                                  </div>
                                )}
                                {!member.hostelName && !member.busNumber && (
                                  <p className="text-xs">No residence or transport details provided.</p>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <p className="text-xs font-semibold uppercase tracking-wide text-foreground/80">Ministry Profile</p>
                              <div className="rounded-md border border-border/70 bg-muted/40 p-3 space-y-3">
                                {(member.talents?.length || 0) > 0 && (
                                  <div className="space-y-1.5">
                                    <p className="text-xs uppercase tracking-wide">Talents</p>
                                    <div className="flex gap-2 flex-wrap">
                                      {member.talents?.map((talent) => (
                                        <Badge key={talent} variant="secondary" className="text-xs">{talent}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {(member.fieldOfInterest?.length || 0) > 0 && (
                                  <div className="space-y-1.5">
                                    <p className="text-xs uppercase tracking-wide">Interests</p>
                                    <div className="flex gap-2 flex-wrap">
                                      {member.fieldOfInterest?.map((item) => (
                                        <Badge key={item} variant="outline" className="text-xs">{item}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {member.spiritualCommitment && (
                                  <div className="space-y-1.5">
                                    <p className="text-xs uppercase tracking-wide">Faith Level</p>
                                    <p className="text-xs text-foreground">{member.spiritualCommitment}</p>
                                  </div>
                                )}

                                {(member.talents?.length || 0) === 0 &&
                                  (member.fieldOfInterest?.length || 0) === 0 &&
                                  !member.spiritualCommitment && (
                                    <p className="text-xs">No ministry profile details provided.</p>
                                  )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}