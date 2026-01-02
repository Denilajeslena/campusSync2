import { useStore } from "@/lib/store";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Bell, Calendar as CalendarIcon, Megaphone, UserCircle, ArrowRight } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useState, useEffect } from "react";

// Import role-specific dashboards
import StudentDashboard from "./student";
import ClubAdminDashboard from "./club-admin";
import AdminDashboard from "./admin";

export default function UnifiedDashboard() {
  const { currentUser } = useStore();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [tabLoading, setTabLoading] = useState(false);

  useEffect(() => {
    setTabLoading(true);
    const timer = setTimeout(() => setTabLoading(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  if (!currentUser) {
    // Only show this if user manually navigates to /dashboard unauthenticated
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">Please log in to view the dashboard.</p>
        <Link href="/auth">
          <Button>Go to Login</Button>
        </Link>
      </div>
    );
  }

  // Common Widgets for Everyone
  const CommonWidgets = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Welcome Card */}
      <Card className="md:col-span-2 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/10">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">Welcome back, {currentUser.name}!</CardTitle>
              <CardDescription className="mt-2 text-base">
                You are logged in as a <Badge variant="outline" className="ml-1 capitalize">{currentUser.role.replace('_', ' ')}</Badge>
              </CardDescription>
            </div>
            <div className="hidden sm:block">
              <UserCircle className="h-16 w-16 text-primary/20" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Check out the latest campus announcements and your upcoming schedule below.
          </p>
        </CardContent>
      </Card>

      {/* Announcements Widget */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-orange-500" />
            <CardTitle className="text-base">Announcements</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-1 pb-3 border-b last:border-0 last:pb-0">
            <span className="text-sm font-medium">Campus Closed on Friday</span>
            <span className="text-xs text-muted-foreground">Due to maintenance work.</span>
          </div>
          <div className="flex flex-col gap-1 pb-3 border-b last:border-0 last:pb-0">
            <span className="text-sm font-medium">Club Fair 2025</span>
            <span className="text-xs text-muted-foreground">Register your booth by Monday.</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="container mx-auto p-4 md:p-8">
      <CommonWidgets />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="dashboard">My Dashboard</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="notifications">
            Notifications 
            <Badge variant="secondary" className="ml-2 h-5 px-1.5 min-w-[1.25rem]">3</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {tabLoading ? (
            <div className="flex justify-center py-8">
              <Spinner className="size-6" />
            </div>
          ) : (
            <>
              {/* Render Role-Specific Dashboard Content */}
              {currentUser.role === 'student' && <StudentDashboard />}
              {currentUser.role === 'club_admin' && <ClubAdminDashboard />}
              {currentUser.role === 'admin' && <AdminDashboard />}
            </>
          )}
        </TabsContent>

        <TabsContent value="activity">
          {tabLoading ? (
            <div className="flex justify-center py-8">
              <Spinner className="size-6" />
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Activity Feed</CardTitle>
                <CardDescription>Your recent interactions across the platform.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  No recent activity to show.
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="notifications">
          {tabLoading ? (
            <div className="flex justify-center py-8">
              <Spinner className="size-6" />
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((_, i) => (
                    <div key={i} className="flex gap-4 items-start p-4 rounded-lg bg-muted/30">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                        <Bell className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium">New Event: Hackathon 2025</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Registration is now open for the annual hackathon. Secure your spot!
                        </p>
                        <span className="text-xs text-muted-foreground mt-2 block">2 hours ago</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}