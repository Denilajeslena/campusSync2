import { Route } from "wouter";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/home";
import AuthPage from "@/pages/auth";
import EventPage from "@/pages/event";
import ClubPage from "@/pages/club";
import UnifiedDashboard from "@/pages/dashboard/main";

function App() {
  return (
    <Layout>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/dashboard" component={UnifiedDashboard} />
      <Route path="/events" component={EventPage} />
      <Route path="/clubs" component={ClubPage} />
    </Layout>
  );
}

export default App;