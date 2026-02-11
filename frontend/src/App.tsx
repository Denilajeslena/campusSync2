import { Route, Switch } from "wouter";
import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";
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

const ClubAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation("/auth");
    return null;
  }

  if (role !== "club_admin") {
    setLocation("/");
    return null;
  }

  return <>{children}</>;
};

const SuperAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation("/auth");
    return null;
  }

  if (role !== "super_admin") {
    setLocation("/");
    return null;
  }

  return <>{children}</>;
};

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Switch>
        {/* Landing Page - Root Route */}
        <Route path="/">
          <Layout>
            <HomePage />
          </Layout>
        </Route>

        {/* Attendance Scan Route */}
        <Route path="/attendance/scan/:eventId">
          <AttendanceScan />
        </Route>

        {/* Auth Route */}
        <Route path="/auth">
          <Login />
        </Route>

        {/* Student Dashboard Route */}
        <Route path="/dashboard">
          <Layout>
            <StudentDashboard />
          </Layout>
        </Route>

        {/* Club Admin Routes */}
        <Route path="/club/:slug/admin/:rest*">
          <ClubAdminRoute>
            <Switch>
              <Route path="/club/:slug/admin/dashboard">
                <ClubAdminLayout>
                  <ClubAdminDashboard />
                </ClubAdminLayout>
              </Route>
              <Route path="/club/:slug/admin/events/:eventId">
                <ClubAdminLayout>
                  <ClubAdminEventDetailsPage />
                </ClubAdminLayout>
              </Route>
              <Route path="/club/:slug/admin/events">
                <ClubAdminLayout>
                  <ClubEventsPage />
                </ClubAdminLayout>
              </Route>
              <Route path="/club/:slug/admin/members">
                <ClubAdminLayout>
                  <ClubMembersPage />
                </ClubAdminLayout>
              </Route>
              <Route path="/club/:slug/admin/analytics">
                <ClubAdminLayout>
                  <ClubAdminAnalytics />
                </ClubAdminLayout>
              </Route>
              <Route path="/club/:slug/admin/registrations">
                <ClubAdminLayout>
                  <ClubAdminRegistrations />
                </ClubAdminLayout>
              </Route>
              <Route path="/club/:slug/admin">
                <ClubAdminLayout>
                  <ClubAdminDashboard />
                </ClubAdminLayout>
              </Route>
            </Switch>
          </ClubAdminRoute>
        </Route>

        {/* Super Admin Routes */}
        <Route path="/super-admin/:rest*">
          <SuperAdminRoute>
            <SuperAdminLayout>
              <Switch>
                <Route path="/super-admin/dashboard" component={SuperAdminDashboard} />
                <Route path="/super-admin/club-admins" component={SuperAdminClubAdmins} />
                <Route path="/super-admin/students" component={SuperAdminStudents} />
                <Route path="/super-admin/events" component={SuperAdminEvents} />
                <Route path="/super-admin/clubs" component={SuperAdminClubs} />
                <Route path="/super-admin/approvals" component={SuperAdminApprovals} />
                <Route path="/super-admin/analytics" component={SuperAdminAnalytics} />
                <Route path="/super-admin/system" component={SuperAdminSystem} />
                <Route component={SuperAdminDashboard} />
              </Switch>
            </SuperAdminLayout>
          </SuperAdminRoute>
        </Route>

        {/* Public Routes */}
        <Route path="/event/:eventId/register">
          <Layout>
            <EventRegistration />
          </Layout>
        </Route>

        <Route path="/student/scan">
          <Layout>
            <ScanQR />
          </Layout>
        </Route>

        <Route path="/student/my-events">
          <Layout>
            <MyEvents />
          </Layout>
        </Route>

        <Route path="/student">
          <Layout>
            <StudentApp />
          </Layout>
        </Route>

        <Route path="/activities">
          <Layout>
            <Activities />
          </Layout>
        </Route>

        <Route path="/profile">
          <Layout>
            <Profile />
          </Layout>
        </Route>

        <Route path="/events">
          <Layout>
            <EventPage />
          </Layout>
        </Route>

        <Route path="/clubs/:slug">
          <Layout>
            <StudentClubPage />
          </Layout>
        </Route>

        <Route path="/clubs">
          <Layout>
            <StudentClubPage />
          </Layout>
        </Route>

        <Route path="/unauthorized">
          <Layout>
            <Unauthorized />
          </Layout>
        </Route>



        <Route>
          <Layout>
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
              <h1 className="text-4xl font-bold mb-4">404</h1>
              <p>Page not found</p>
            </div>
          </Layout>
        </Route>
      </Switch>
    </div>
  );
}

export default App;