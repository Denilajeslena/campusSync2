import { useState } from "react";
import { loginUser } from "../services/auth";
import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Tabs + forgot password
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const login = useAuthStore((s) => s.login);
  const [, setLocation] = useLocation();


  /* === LOGIN === */

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      const data = await loginUser(email, password);

      login({
        token: data.token,
        user: data.user,
      });

      if (data.user.role === "super_admin") {
        setLocation("/super-admin/dashboard");
      } else if (data.user.role === "club_admin") {
        setLocation(`/club/${data.user.clubSlug}/admin/dashboard`);
      } else {
        setLocation("/dashboard");
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Login failed ❌");
    } finally {
      setLoading(false);
    }
  };

  /* ================= REGISTER (placeholder) ================= */

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    alert("Registration functionality coming soon!");
  };

  /* ================= FORGOT PASSWORD ================= */

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 1500));
      setResetSent(true);

      setTimeout(() => {
        setResetSent(false);
        setShowForgotPassword(false);
        setForgotEmail("");
      }, 3000);
    } catch {
      alert("Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  /* ================= DEMO LOGIN ================= */

  const handleDemoLogin = (role: "student" | "club_admin" | "super_admin") => {
    if (role === "student") {
      setEmail("student@karunya.edu.in");
      setPassword("password");
    } else if (role === "club_admin") {
      setEmail("music@karunya.edu.in");
      setPassword("password");
    } else {
      setEmail("admin@karunya.edu.in");
      setPassword("password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Back */}
      <button
        onClick={() => setLocation("/")}
        className="absolute top-6 left-6 flex items-center gap-2 text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in-up opacity-0">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center glow">
              <span className="text-2xl font-bold text-white">CS</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold gradient-text">CampusSync</h1>
          <p className="text-muted-foreground text-sm">
            Connect · Collaborate · Create
          </p>
        </div>

        {/* Tabs */}
        {!showForgotPassword && (
          <div className="flex bg-card/50 rounded-lg p-1 mb-6 border border-border/50">
            <button
              onClick={() => setActiveTab("login")}
              className={`flex-1 py-2 rounded-md text-sm transition ${
                activeTab === "login"
                  ? "bg-background text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setActiveTab("register")}
              className={`flex-1 py-2 rounded-md text-sm transition ${
                activeTab === "register"
                  ? "bg-background text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              Register
            </button>
          </div>
        )}

        {/* LOGIN / REGISTER / FORGOT */}
        {!showForgotPassword ? (
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-center text-2xl">
                {activeTab === "login" ? "Welcome Back" : "Create Account"}
              </CardTitle>
            </CardHeader>

            <CardContent>
              {activeTab === "login" ? (
                <form className="space-y-4" onSubmit={handleLogin}>
                  {/* Email */}
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="you@karunya.edu.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 glass-input"
                      required
                    />
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10 glass-input"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  {/* Forgot */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-sm text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-primary to-secondary"
                  >
                    {loading ? "Logging in..." : "Sign In"}
                  </Button>

                  {/* Demo */}
                  <div className="flex gap-2 justify-center pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDemoLogin("student")}
                    >
                      Student
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDemoLogin("club_admin")}
                    >
                      Club Admin
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDemoLogin("super_admin")}
                    >
                      Super Admin
                    </Button>
                  </div>
                </form>
              ) : (
                <form className="space-y-4" onSubmit={handleRegister}>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10 glass-input"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Building className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="pl-10 glass-input"
                      required
                    />
                  </div>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-md bg-background border border-border p-2 pl-10"
                      required
                    >
                      <option value="">Select Year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>

                  <Button className="w-full" disabled={loading}>
                    Create Account
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="glass-card border-border/50">
            <CardHeader>
              <button
                onClick={() => setShowForgotPassword(false)}
                className="flex items-center gap-2 text-primary text-sm mb-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <CardTitle>Reset Password</CardTitle>
            </CardHeader>

            <CardContent>
              {!resetSent ? (
                <form className="space-y-4" onSubmit={handleForgotPassword}>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="you@karunya.edu.in"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="pl-10 glass-input"
                      required
                    />
                  </div>
                  <Button disabled={loading} className="w-full">
                    {loading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </form>
              ) : (
                <p className="text-center text-sm">
                  Reset link sent to <b>{forgotEmail}</b>
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <p className="text-center text-xs text-muted-foreground mt-6">
          © 2025 CampusSync
        </p>
      </div>
    </div>
  );
}
