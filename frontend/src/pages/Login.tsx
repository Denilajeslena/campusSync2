import { useState } from "react";
import { loginUser } from "../services/auth";
<<<<<<< HEAD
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

=======
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from "lucide-react";
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
<<<<<<< HEAD

  // Register fields (kept)
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Tabs + forgot password (merged)
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const login = useAuthStore((s) => s.login);
  const [, setLocation] = useLocation();
=======
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5

  /* ================= LOGIN ================= */

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
<<<<<<< HEAD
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
=======

      const data = await loginUser(email, password);

      // save token
      localStorage.setItem("token", data.token);

      alert("Login successful ✅");
      console.log("Logged in user:", data.user);

      // later you can navigate based on role
      // example:
      // if (data.user.role === "student") navigate("/students");
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
    } catch (err: any) {
      alert(err.response?.data?.message || "Login failed ❌");
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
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

=======
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Simulate forgot password API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setResetSent(true);
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
      setTimeout(() => {
        setResetSent(false);
        setShowForgotPassword(false);
        setForgotEmail("");
      }, 3000);
<<<<<<< HEAD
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
=======
    } catch (err) {
      alert("Failed to send reset link");
    } finally {
      setLoading(false);
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
    }
  };

  return (
<<<<<<< HEAD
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
=======
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse opacity-20" style={{ animationDuration: "4s" }} />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse opacity-20" style={{ animationDuration: "6s" }} />
      <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-pulse opacity-20" style={{ animationDuration: "5s" }} />

      {/* Main content */}
      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in-up opacity-0" style={{ animationDelay: "0s", animationFillMode: "forwards" }}>
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center shadow-lg glow">
              <span className="text-2xl font-bold text-white">CS</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold gradient-text mb-2">CampusSync</h1>
          <p className="text-muted-foreground text-sm">Connect, Collaborate, Create</p>
        </div>

        {!showForgotPassword ? (
          <Card className="glass-card border-border/50 animate-fade-in-up opacity-0 shadow-2xl" style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}>
            <CardHeader className="space-y-2">
              <CardTitle className="text-2xl text-center">Welcome Back</CardTitle>
              <p className="text-center text-sm text-muted-foreground">Sign in to your account</p>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleLogin}>
                {/* Email Input */}
                <div className="space-y-2 animate-fade-in-up opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
                  <label className="text-sm font-medium text-foreground">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
<<<<<<< HEAD
                      placeholder="you@karunya.edu.in"
                      className="pl-10 glass-input"
=======
                      className="glass-input pl-10 transition-all duration-300"
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
                      required
                    />
                  </div>

<<<<<<< HEAD
                  {/* Password */}
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
=======
                {/* Password Input */}
                <div className="space-y-2 animate-fade-in-up opacity-0" style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}>
                  <label className="text-sm font-medium text-foreground">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
<<<<<<< HEAD
                      placeholder="••••••••"
                      className="pl-10 pr-10 glass-input"
=======
                      className="glass-input pl-10 pr-10 transition-all duration-300"
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
<<<<<<< HEAD
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
=======
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>

<<<<<<< HEAD
                  {/* Forgot */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-sm text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
=======
                {/* Forgot Password Link */}
                <div className="flex justify-end" style={{ animationDelay: "0.4s" }}>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-primary hover:text-primary/80 transition-colors font-medium hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Login Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all duration-300 animate-fade-in-up opacity-0"
                  style={{ animationDelay: "0.5s", animationFillMode: "forwards" }}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⏳</span>
                      Logging in...
                    </span>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>

              {/* Divider */}
              <div className="relative my-6 animate-fade-in-up opacity-0" style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}>
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/30"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card/60 px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>

              {/* Demo Info */}
              <div className="bg-accent/30 border border-accent/50 rounded-lg p-3 text-center text-xs text-muted-foreground animate-fade-in-up opacity-0" style={{ animationDelay: "0.7s", animationFillMode: "forwards" }}>
                <p>Demo: use any email and password</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="glass-card border-border/50 animate-fade-in-up opacity-0 shadow-2xl" style={{ animationDelay: "0.1s", animationFillMode: "forwards" }}>
            <CardHeader className="space-y-2">
              <button
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetSent(false);
                  setForgotEmail("");
                }}
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors text-sm font-medium mb-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </button>
              <CardTitle className="text-2xl">Reset Password</CardTitle>
              <p className="text-center text-sm text-muted-foreground">
                {resetSent
                  ? "Check your email for a password reset link"
                  : "Enter your email address and we'll send you a link to reset your password"}
              </p>
            </CardHeader>
            <CardContent>
              {!resetSent ? (
                <form className="space-y-4" onSubmit={handleForgotPassword}>
                  <div className="space-y-2 animate-fade-in-up opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
                    <label className="text-sm font-medium text-foreground">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="glass-input pl-10 transition-all duration-300"
                        required
                      />
                    </div>
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
<<<<<<< HEAD
                    className="w-full bg-gradient-to-r from-primary to-secondary"
                  >
                    {loading ? "Logging in..." : "Sign In"}
                  </Button>

                  {/* Demo */}
                  <div className="flex gap-2 justify-center pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("student")}
                    >
                      Student
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("club_admin")}
                    >
                      Club Admin
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("super_admin")}
                    >
                      Super Admin
                    </Button>
                  </div>
                </form>
              ) : (
                <form className="space-y-4" onSubmit={handleRegister}>
                  <Input
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <Input
                    placeholder="Department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                  />
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full rounded-md bg-background border border-border p-2"
                    required
                  >
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>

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
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                  />
                  <Button disabled={loading} className="w-full">
=======
                    className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all duration-300 animate-fade-in-up opacity-0"
                    style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}
                  >
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
                    {loading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </form>
              ) : (
<<<<<<< HEAD
                <p className="text-center text-sm">
                  Reset link sent to <b>{forgotEmail}</b>
                </p>
=======
                <div className="text-center space-y-4 animate-fade-in-up opacity-0" style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center animate-bounce">
                      <span className="text-3xl">✓</span>
                    </div>
                  </div>
                  <p className="text-foreground font-medium">Email sent successfully!</p>
                  <p className="text-sm text-muted-foreground">
                    We've sent a password reset link to <span className="font-medium text-foreground">{forgotEmail}</span>
                  </p>
                </div>
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
              )}
            </CardContent>
          </Card>
        )}

<<<<<<< HEAD
        <p className="text-center text-xs text-muted-foreground mt-6">
          © 2025 CampusSync
=======
        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6 animate-fade-in-up opacity-0" style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}>
          © 2025 CampusSync. All rights reserved.
>>>>>>> cd6222aa5f04bd1f80e0a6b9e92e8b19d4ec20d5
        </p>
      </div>
    </div>
  );
}
