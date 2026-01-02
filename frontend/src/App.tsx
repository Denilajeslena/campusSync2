
import { Route } from "wouter";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/home";
import AuthPage from "@/pages/auth";
import EventPage from "@/pages/event";
import ClubPage from "@/pages/club";
import UnifiedDashboard from "@/pages/dashboard/main";
import Activities from "@/pages/activities";
import Profile from "@/pages/profile";
import SettingsModal from "@/components/ui/settings-modal";

function App() {
  return (
    <>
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