import { Route } from "wouter";
import Layout from "@/components/layout/layout";
import HomePage from "@/pages/home";
import SignIn from "@/pages/SignIn";
import SignUp from "./pages/SignUp";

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
      <Route path="/events">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold">Events</h1>
        </div>
      </Route>
      <Route path="/clubs">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold">Clubs</h1>
        </div>
      </Route>
    </Layout>
  );
}

export default App;
