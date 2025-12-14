import { Route } from "wouter";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/home";
import EventPage from "@/pages/event";
import ClubPage from "@/pages/club";
import SignIn from "@/pages/SignIn";
import SignUp from "@/pages/SignUp";
function App() {
  return (
    <Layout>
      <Route path="/" component={HomePage} />
      <Route path="/signin" component={SignIn} />
      <Route path="/signup" component={SignUp} />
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
