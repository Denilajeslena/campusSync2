import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useClubAdminData } from "@/hooks/useClubAdminData";
import { useAuthStore } from "@/lib/authStore";
import { api } from "@/lib/api";
import { Search, Download, CheckCircle2, XCircle, BarChart3, PieChart as PieChartIcon, Activity } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";

type SortField = "createdAt" | "department" | "status";
type SortDirection = "asc" | "desc";

interface CombinedRow {
  id: string;
  name: string;
  email: string;
  department: string;
  year: string;
  status: string;
  createdAt: string;
  eventTitle: string;
}

const PIE_COLORS = ["#16a34a", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#e11d48"];

function toCsv(rows: CombinedRow[]) {
  const headers = ["Name", "Email", "Department", "Year", "Status", "Event", "CreatedAt"];
  const values = rows.map((r) => [
    r.name,
    r.email,
    r.department,
    r.year,
    r.status,
    r.eventTitle,
    new Date(r.createdAt).toISOString()
  ]);

  return [headers, ...values]
    .map((line) => line.map((item) => `"${String(item).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export default function ClubRegistrationsPage() {
  const role = useAuthStore((state) => state.role);
  const {
    club,
    registrations,
    adminRegistrations,
    adminAnalytics,
    loading,
    error,
    approveStudent,
    rejectStudent,
    refresh
  } = useClubAdminData();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [eventFilter, setEventFilter] = useState("all");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [clubAdminPendingUsers, setClubAdminPendingUsers] = useState<any[]>([]);

  const isSuperAdmin = role === "super_admin";
  const showUserApprovalRows = role === "super_admin" || role === "club_admin";

  useEffect(() => {
    const fetchClubAdminPendingUsers = async () => {
      if (role !== "club_admin") {
        setClubAdminPendingUsers([]);
        return;
      }

      try {
        const response = await api.get("/admin/registrations?status=pending");
        console.log("[FRONTEND] admin registrations:", response.data);
        setClubAdminPendingUsers(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error("[FRONTEND] failed to fetch pending users for club admin:", err);
        setClubAdminPendingUsers([]);
      }
    };

    fetchClubAdminPendingUsers();
  }, [role, loading]);

  const rows = useMemo<CombinedRow[]>(() => {
    if (showUserApprovalRows) {
      const source = role === "super_admin" ? adminRegistrations : clubAdminPendingUsers;
      return source.map((u) => ({
        id: u._id,
        name: (u.firstName && u.lastName) ? `${u.firstName} ${u.lastName}` : (u.name || "Unknown"),
        email: u.email,
        department: u.department || "Unknown",
        year: u.year || "Unknown",
        status: u.status,
        createdAt: u.createdAt,
        eventTitle: "N/A"
      }));
    }

    return registrations.map((r) => ({
      id: r._id,
      name: r.studentName,
      email: r.studentEmail,
      department: r.department || "Unknown",
      year: r.year || "Unknown",
      status: r.status,
      createdAt: r.registeredAt,
      eventTitle: r.eventTitle || "Unknown Event"
    }));
  }, [adminRegistrations, clubAdminPendingUsers, registrations, role, showUserApprovalRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();

    const output = rows.filter((row) => {
      const matchesSearch =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" || row.status === statusFilter;
      const matchesDepartment = departmentFilter === "all" || row.department === departmentFilter;
      const matchesYear = yearFilter === "all" || row.year === yearFilter;
      const matchesEvent = eventFilter === "all" || row.eventTitle === eventFilter;

      return matchesSearch && matchesStatus && matchesDepartment && matchesYear && matchesEvent;
    });

    output.sort((a, b) => {
      let comparison = 0;
      if (sortField === "createdAt") {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortField === "department") {
        comparison = a.department.localeCompare(b.department);
      } else {
        comparison = a.status.localeCompare(b.status);
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return output;
  }, [rows, search, statusFilter, departmentFilter, yearFilter, eventFilter, sortField, sortDirection]);

  const stats = useMemo(() => {
    if (isSuperAdmin) {
      return {
        total: adminAnalytics.totalRegistrations,
        approved: adminAnalytics.approvedCount,
        pending: adminAnalytics.pendingCount,
        rejected: adminAnalytics.rejectedCount,
        avgApprovalTime: adminAnalytics.avgApprovalTime
      };
    }

    const total = rows.length;
    const approved = rows.filter((r) => r.status === "approved" || r.status === "checked-in").length;
    const pending = rows.filter((r) => r.status === "pending").length;
    const rejected = rows.filter((r) => r.status === "rejected").length;
    return { total, approved, pending, rejected, avgApprovalTime: 0 };
  }, [adminAnalytics, isSuperAdmin, rows]);

  const departmentDistribution = useMemo(() => {
    if (showUserApprovalRows) {
      if (isSuperAdmin) return adminAnalytics.departmentDistribution;
    }
    return Object.entries(rows.reduce((acc: Record<string, number>, row) => {
      acc[row.department] = (acc[row.department] || 0) + 1;
      return acc;
    }, {})).map(([name, value]) => ({ name, value }));
  }, [adminAnalytics.departmentDistribution, isSuperAdmin, rows, showUserApprovalRows]);

  const registrationsPerEvent = useMemo(() => {
    if (showUserApprovalRows) {
      if (isSuperAdmin) return adminAnalytics.registrationsPerEvent;
      return [{ name: "Pending User Approvals", value: rows.length }];
    }
    return Object.entries(rows.reduce((acc: Record<string, number>, row) => {
      acc[row.eventTitle] = (acc[row.eventTitle] || 0) + 1;
      return acc;
    }, {})).map(([name, value]) => ({ name, value }));
  }, [adminAnalytics.registrationsPerEvent, isSuperAdmin, rows, showUserApprovalRows]);

  const attendanceTrend = useMemo(() => {
    if (showUserApprovalRows) {
      if (isSuperAdmin) return adminAnalytics.attendanceTrend;
    }

    const buckets = new Map<string, number>();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en", { weekday: "short" });
      buckets.set(key, 0);
    }

    for (const row of rows) {
      const key = new Date(row.createdAt).toLocaleDateString("en", { weekday: "short" });
      if (buckets.has(key)) {
        buckets.set(key, (buckets.get(key) || 0) + 1);
      }
    }

    return Array.from(buckets.entries()).map(([day, value]) => ({ day, value }));
  }, [adminAnalytics.attendanceTrend, isSuperAdmin, rows, showUserApprovalRows]);

  const departments = useMemo(() => [...new Set(rows.map((r) => r.department))].filter(Boolean), [rows]);
  const years = useMemo(() => [...new Set(rows.map((r) => r.year))].filter(Boolean), [rows]);
  const events = useMemo(() => [...new Set(rows.map((r) => r.eventTitle))].filter((v) => v && v !== "N/A"), [rows]);

  const exportCsv = () => {
    const csv = toCsv(filteredRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="py-10 text-center text-muted-foreground">Loading registrations...</div>;
  }

  if (error) {
    return <div className="py-10 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{isSuperAdmin ? "Admin Registrations" : `${club?.name || "Club"} Registrations`}</h1>
          <p className="text-muted-foreground">Live database data with approval workflow and analytics.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={refresh}>Refresh</Button>
          <Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />Export CSV</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Total</p><p className="text-3xl font-bold">{stats.total}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Approved</p><p className="text-3xl font-bold text-green-600">{stats.approved}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Pending</p><p className="text-3xl font-bold text-amber-600">{stats.pending}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Rejected</p><p className="text-3xl font-bold text-red-600">{stats.rejected}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Avg Approval Time</p><p className="text-3xl font-bold">{stats.avgApprovalTime}h</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" />Registrations Per Event</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={registrationsPerEvent}>
                <XAxis dataKey="name" fontSize={11} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><PieChartIcon className="h-5 w-5" />Department Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <RechartsPieChart>
                <Pie data={departmentDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                  {departmentDistribution.map((_, idx) => <Cell key={`cell-${idx}`} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" />Attendance Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={attendanceTrend}>
                <XAxis dataKey="day" fontSize={11} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#16a34a" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input className="w-full rounded-md border bg-muted py-2 pl-9 pr-3 text-sm" placeholder="Search by name/email" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="rounded-md border bg-muted px-3 py-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select className="rounded-md border bg-muted px-3 py-2 text-sm" value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
            <option value="all">All departments</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="rounded-md border bg-muted px-3 py-2 text-sm" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
            <option value="all">All years</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select className="rounded-md border bg-muted px-3 py-2 text-sm" value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
            <option value="all">All events</option>
            {events.map((ev) => <option key={ev} value={ev}>{ev}</option>)}
          </select>
          <div className="flex gap-2">
            <select className="w-full rounded-md border bg-muted px-2 py-2 text-sm" value={sortField} onChange={(e) => setSortField(e.target.value as SortField)}>
              <option value="createdAt">Sort by date</option>
              <option value="department">Sort by department</option>
              <option value="status">Sort by status</option>
            </select>
            <select className="w-full rounded-md border bg-muted px-2 py-2 text-sm" value={sortDirection} onChange={(e) => setSortDirection(e.target.value as SortDirection)}>
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Registrations ({filteredRows.length})</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {filteredRows.length === 0 && <p className="text-sm text-muted-foreground">No records found.</p>}
          {filteredRows.map((row) => (
            <div key={row.id} className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold">{row.name}</p>
                <p className="text-sm text-muted-foreground">{row.email}</p>
                <p className="text-sm text-muted-foreground">{row.department} | {row.year} | {new Date(row.createdAt).toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">{row.eventTitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{row.status}</Badge>
                {showUserApprovalRows && row.status === "pending" && (
                  <>
                    <Button size="sm" onClick={() => approveStudent(row.id)} className="bg-green-600 hover:bg-green-700">
                      <CheckCircle2 className="mr-1 h-4 w-4" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => rejectStudent(row.id)} className="text-red-600 hover:bg-red-50">
                      <XCircle className="mr-1 h-4 w-4" /> Deny
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
