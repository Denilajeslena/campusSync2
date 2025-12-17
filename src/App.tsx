import { Route, useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { useEffect } from "react";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/home";
import AuthPage from "@/pages/auth";
import EventPage from "@/pages/event";
import ClubPage from "@/pages/club";
import UnifiedDashboard from "@/pages/dashboard/main";
import Activities from "@/pages/activities";
import Profile from "@/pages/profile";
import { Spinner } from "@/components/ui/spinner";
import SettingsModal from "@/components/ui/settings-modal";

function App() {
  const isLoading = useStore((state) => state.isLoading);
  const setLoading = useStore((state) => state.setLoading);
  const [location] = useLocation();

  // FIX: Force loading to false when the app mounts or location changes
  useEffect(() => {
    // Small delay to ensure smooth transition if it was navigating
    const timer = setTimeout(() => setLoading(false), 50);
    return () => clearTimeout(timer);
  }, [location, setLoading]);

  return (
    <>
      {/* Global Components */}
      {isLoading && <Spinner />}
      <SettingsModal /> 

      <Layout>
        <Route path="/" component={HomePage} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/dashboard" component={UnifiedDashboard} />
        <Route path="/activities" component={Activities} />
        <Route path="/profile" component={Profile} />
        <Route path="/events" component={EventPage} />
        <Route path="/clubs" component={ClubPage} />
      </Layout>
    </>
  );
}

export default App;