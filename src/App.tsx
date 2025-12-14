import { Route } from "wouter";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/home";
import AuthPage from "@/pages/auth";
import EventPage from "@/pages/event";
import ClubPage from "@/pages/club";

function App() {
  return (
    <Layout>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/dashboard">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
        </div>
      </Route>
      <Route path="/events" component={EventPage} />
      <Route path="/clubs" component={ClubPage} />
    </Layout>
  );
}

export default App;