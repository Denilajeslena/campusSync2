import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/lib/authStore";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/students/home";
import EventPage from "@/pages/students/event";
import StudentClubPage from "@/pages/students/club";
import StudentDashboard from "@/pages/students/dashboard";
import StudentApp from "@/pages/StudentApp";
import Activities from "@/pages/students/activities";
import Profile from "@/pages/students/profile";
import MyEvents from "@/pages/my-events";
import ScanQR from "@/pages/scan";
import EventRegistration from "@/pages/EventRegistration";
import Unauthorized from "./pages/unauthorized";
import ClubAdminLayout from "@/pages/club-admin/ClubAdminLayout";
import ClubAdminDashboard from "@/pages/club-admin/ClubAdminDashboard";
import ClubEventsPage from "@/pages/club-admin/Events";
import ClubMembersPage from "@/pages/club-admin/Members";
import ClubAdminAnalytics from "@/pages/club-admin/Analytics";
import ClubAdminRegistrations from "@/pages/club-admin/Registrations";
import ClubAdminEventDetailsPage from "@/pages/club-admin/EventDetails";
import SuperAdminLayout from "@/pages/super-admin/SuperAdminLayout";
import SuperAdminDashboard from "@/pages/super-admin/Dashboard";
import SuperAdminClubAdmins from "@/pages/super-admin/ClubAdmins";
import SuperAdminStudents from "@/pages/super-admin/students";
import SuperAdminEvents from "@/pages/super-admin/events";
import SuperAdminClubs from "@/pages/super-admin/Clubs";
import SuperAdminApprovals from "@/pages/super-admin/Approvals";
import SuperAdminAnalytics from "@/pages/super-admin/Analytics";
import SuperAdminSystem from "@/pages/super-admin/System";
import AttendanceScan from "./pages/AttendanceScan";
import Login from "./pages/Login";

function ClubAdminRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (role !== "club_admin") return <Navigate to="/" replace />;

  return <Outlet />;
}

function SuperAdminRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (role !== "super_admin") return <Navigate to="/" replace />;

  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route element={<Layout />}>
          <Route index path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/event/:eventId/register" element={<EventRegistration />} />
          <Route path="/student/scan" element={<ScanQR />} />
          <Route path="/student/my-events" element={<MyEvents />} />
          <Route path="/student/*" element={<StudentApp />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/events" element={<EventPage />} />
          <Route path="/clubs/:slug" element={<StudentClubPage />} />
          <Route path="/clubs" element={<StudentClubPage />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<div className="flex flex-col items-center justify-center min-h-[50vh]"><h1 className="text-4xl font-bold mb-4">404</h1><p>Page not found</p></div>} />
        </Route>

        {/* Auth */}
        <Route path="/auth" element={<Login />} />
        <Route path="/attendance/scan/:eventId" element={<AttendanceScan />} />

        {/* Club Admin Routes */}
        <Route element={<ClubAdminRoute />}>
          <Route path="/club/:slug/admin" element={<ClubAdminLayout />}>
            <Route index element={<ClubAdminDashboard />} />
            <Route path="dashboard" element={<ClubAdminDashboard />} />
            <Route path="events" element={<ClubEventsPage />} />
            <Route path="events/:eventId" element={<ClubAdminEventDetailsPage />} />
            <Route path="members" element={<ClubMembersPage />} />
            <Route path="analytics" element={<ClubAdminAnalytics />} />
            <Route path="registrations" element={<ClubAdminRegistrations />} />
          </Route>
        </Route>

        {/* Super Admin Routes */}
        <Route element={<SuperAdminRoute />}>
          <Route path="/super-admin" element={<SuperAdminLayout />}>
            <Route index element={<SuperAdminDashboard />} />
            <Route path="dashboard" element={<SuperAdminDashboard />} />
            <Route path="club-admins" element={<SuperAdminClubAdmins />} />
            <Route path="students" element={<SuperAdminStudents />} />
            <Route path="events" element={<SuperAdminEvents />} />
            <Route path="clubs" element={<SuperAdminClubs />} />
            <Route path="approvals" element={<SuperAdminApprovals />} />
            <Route path="registrations" element={<ClubAdminRegistrations />} />
            <Route path="analytics" element={<SuperAdminAnalytics />} />
            <Route path="system" element={<SuperAdminSystem />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;