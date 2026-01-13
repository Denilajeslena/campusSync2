import { Route, Switch } from "wouter";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/students/home";
import AuthPage from "@/pages/students/auth";
import EventPage from "@/pages/students/event";
import ClubPage from "@/pages/students/club";
import StudentDashboard from "@/pages/students/dashboard";
import Activities from "@/pages/students/activities";
import Profile from "@/pages/students/profile";
import ClubAdminLayout from "@/pages/club-admin/ClubAdminLayout";
import ClubAdminDashboard from "@/pages/club-admin/Dashboard";
import ClubEventsPage from "@/pages/club-admin/Events";
import ClubMembersPage from "@/pages/club-admin/Members";
import ClubSettingsPage from "@/pages/club-admin/Settings";
import ClubAdminProfile from "@/pages/club-admin/Profile";
import ClubAdminAnalytics from "@/pages/club-admin/Analytics";
import ClubAdminRegistrations from "@/pages/club-admin/Registrations";
import MyEvents from "@/pages/my-events";
import SuperAdminLayout from "@/pages/super-admin/SuperAdminLayout";
import SuperAdminDashboard from "@/pages/super-admin/Dashboard";
import SuperAdminClubAdmins from "@/pages/super-admin/ClubAdmins";
import SuperAdminStudents from "@/pages/super-admin/students";
import SuperAdminEvents from "@/pages/super-admin/events";
import SuperAdminClubs from "@/pages/super-admin/Clubs";
import SuperAdminApprovals from "@/pages/super-admin/Approvals";
import SuperAdminAnalytics from "@/pages/super-admin/Analytics";
import SuperAdminSystem from "@/pages/super-admin/System";
import ScanQR from "@/pages/scan";
import EventRegistration from "@/pages/EventRegistration";

function App() {
  const currentUser = useStore((state) => state.currentUser);
  
  // Clear any problematic persisted state on app load
  useEffect(() => {
    const persistedState = localStorage.getItem('campus-sync-storage');
    if (persistedState) {
      try {
        const parsed = JSON.parse(persistedState);
        // If there's a super admin user persisted, clear it for now
        if (parsed.state?.currentUser?.role === 'super_admin') {
          localStorage.removeItem('campus-sync-storage');
          window.location.reload();
        }
      } catch (e) {
        // If parsing fails, clear the storage
        localStorage.removeItem('campus-sync-storage');
      }
    }
  }, []);

  // Route guard for admin routes
  const AdminRoute = ({ children, requiredRole }: { children: React.ReactNode; requiredRole: string }) => {
    if (!currentUser || currentUser.role !== requiredRole) {
      return (
        <Layout>
          <HomePage />
        </Layout>
      );
    }
    return <>{children}</>;
  };

  return (
    <div className="min-h-screen bg-background">
      <Switch>
        <Route path="/super-admin/dashboard">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminDashboard />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin/club-admins">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminClubAdmins />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin/students">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminStudents />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin/events">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminEvents />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin/clubs">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminClubs />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin/approvals">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminApprovals />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin/analytics">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminAnalytics />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin/system">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminSystem />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/super-admin">
          <AdminRoute requiredRole="super_admin">
            <SuperAdminLayout>
              <SuperAdminDashboard />
            </SuperAdminLayout>
          </AdminRoute>
        </Route>
        
        <Route path="/club-admin/dashboard">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubAdminDashboard />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>

        <Route path="/club-admin/events">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubEventsPage />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>

        <Route path="/club-admin/members">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubMembersPage />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>

        <Route path="/club-admin/settings">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubSettingsPage />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>

        <Route path="/club-admin/analytics">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubAdminAnalytics />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>

        <Route path="/club-admin/registrations">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubAdminRegistrations />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>

        <Route path="/club-admin/profile">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubAdminProfile />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>

        <Route path="/club-admin">
          <AdminRoute requiredRole="club_admin">
            <ClubAdminLayout>
              <ClubAdminDashboard />
            </ClubAdminLayout>
          </AdminRoute>
        </Route>
        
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

        <Route path="/auth">
          <Layout>
            <AuthPage />
          </Layout>
        </Route>

        <Route path="/dashboard">
          <Layout>
            <StudentDashboard />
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

        <Route path="/clubs">
          <Layout>
            <ClubPage />
          </Layout>
        </Route>

        <Route path="/">
          <Layout>
            <HomePage />
          </Layout>
        </Route>
      </Switch>
    </div>
  );
}

export default App;