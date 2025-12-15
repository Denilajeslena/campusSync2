import { Route } from "wouter";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/home";
import AuthPage from "@/pages/auth";
import EventPage from "@/pages/event";
import ClubPage from "@/pages/club";
import StudentDashboard from "@/pages/dashboard";

function App() {
  return (
    <Layout>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/dashboard" component={StudentDashboard} />
      <Route path="/events" component={EventPage} />
      <Route path="/clubs" component={ClubPage} />
    </Layout>
  );
}

export default App;