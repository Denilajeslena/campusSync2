import { useState } from "react";
import { loginUser, registerUser } from "../services/auth";
import { useAuthStore } from "@/lib/authStore";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";
import axios from "axios";



export default function Login() {
  // Add a prop or state to determine if admin context is present
  // For now, use a state variable; in a real app, this could come from props, URL, or context
  const [isInviteOrAdminContext] = useState(false); // Set to true if admin invite/context is detected

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [name, setName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [registerRole, setRegisterRole] = useState<"user" | "club_admin" | "super_admin">("user");
const [selectedClub, setSelectedClub] = useState("");
const [capacityInfo, setCapacityInfo] = useState<any>(null);
const [clubs, setClubs] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Tabs + forgot password
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
useEffect(() => {
  const fetchClubs = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/clubs");
      setClubs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  fetchClubs();
}, []);


  /* === LOGIN === */

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    setLoading(true);

    // 🔐 Generate or get existing deviceId
    const deviceId =
      localStorage.getItem("deviceId") || crypto.randomUUID();

    localStorage.setItem("deviceId", deviceId);

    // Send deviceId to backend
    const data = await loginUser(email, password, deviceId);

    login({
      token: data.token,
      user: data.user
    });

    // Role-based redirect
    if (data.user.role === "super_admin") {
      navigate("/super-admin/dashboard");
    } else if (data.user.role === "club_admin") {
      navigate(`/club/${data.user.clubSlug}/admin/dashboard`);
    } else {
      navigate("/dashboard");
    }
  } catch (err: any) {
    alert(err.response?.data?.message || "Login failed ❌");
  } finally {
    setLoading(false);
  }
};
const handleClubChange = async (clubId: string) => {
  setSelectedClub(clubId);

  try {
    const res = await axios.get(
      `http://localhost:5000/api/clubs/capacity/${clubId}`
    );
    setCapacityInfo(res.data);
  } catch (err) {
    console.error(err);
  }
};


  /* ================= REGISTER ================= */
const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();

  // Validation
  if (!name.trim()) {
    alert("Please enter your full name");
    return;
  }

  if (!registerEmail.includes("@")) {
    alert("Please enter a valid email address");
    return;
  }

  if (registerPassword.length < 6) {
    alert("Password must be at least 6 characters");
    return;
  }

  if (registerPassword !== confirmPassword) {
    alert("Passwords do not match");
    return;
  }

  if (registerRole === "user" && !selectedClub) {
    alert("Please select a club");
    return;
  }

  try {
    setLoading(true);

    const data = await registerUser(
      name,
      registerEmail,
      registerPassword,
      registerRole,
      selectedClub
    );

    login({
      token: data.token,
      user: data.user,
    });

    if (data.user.role === "super_admin") {
      navigate("/super-admin/dashboard");
    } else if (data.user.role === "club_admin") {
      navigate(`/club/${data.user.clubSlug}/admin/dashboard`);
    } else {
      navigate("/dashboard");
    }

  } catch (err: any) {
    const errorMsg =
      err.response?.data?.message || "Registration failed";
    alert(errorMsg + " ❌");
  } finally {
    setLoading(false);
  }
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
    <div className="w-screen h-screen fixed overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      <div className="w-full h-full flex items-center justify-center p-4 relative">
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-secondary/10 rounded-full blur-3xl"></div>
        </div>

      {/* Back Button */}


        {/* Tabs */}
        {!showForgotPassword && (
          <div className="flex gap-1 bg-background/50 backdrop-blur-sm rounded-xl p-1 mb-5 border border-border/50 shadow-lg">
            <button
              onClick={() => setActiveTab("login")}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeTab === "login"
                  ? "bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setActiveTab("register")}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeTab === "register"
                  ? "bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Register
            </button>
          </div>
        )}

        {/* Main Card */}
        {!showForgotPassword ? (
          <Card className="glass-card border border-border/50 shadow-2xl max-h-[calc(100vh-250px)] overflow-y-auto">
            <CardHeader className="pb-3 pt-5">
              <CardTitle className="text-center text-xl font-bold">
                {activeTab === "login" ? "Welcome Back" : "Create Account"}
              </CardTitle>
            </CardHeader>

            <CardContent className="pb-5">
             {activeTab === "login" ? (
  <form className="space-y-4" onSubmit={handleLogin}>

                  {/* Email Field */}
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Email Address
                    </label>
                    <div className="relative group">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
                      <Input
                        type="email"
                        placeholder="you@karunya.edu.in"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 pr-4 py-2 glass-input bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
                        required
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Password
                    </label>
                    <div className="relative group">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-10 py-2 glass-input bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors duration-200 pointer-events-auto"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Forgot Password */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors duration-200"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {/* Sign In Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2 bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/30 font-semibold text-sm transition-all duration-200"
                  >
                    {loading ? "Logging in..." : "Sign In"}
                  </Button>

                  {/* Divider */}
                  <div className="flex items-center gap-3 my-3">
                    <div className="flex-1 h-px bg-border/50"></div>
                    <span className="text-xs text-muted-foreground font-semibold">Demo Logins</span>
                    <div className="flex-1 h-px bg-border/50"></div>
                  </div>

                  {/* Demo Buttons */}
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("student")}
                      className="py-1.5 text-xs font-semibold border-border/50 hover:bg-primary/5 hover:border-primary/50 transition-all duration-200"
                    >
                      School
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("club_admin")}
                      className="py-1.5 text-xs font-semibold border-border/50 hover:bg-primary/5 hover:border-primary/50 transition-all duration-200"
                    >
                      Admin
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("super_admin")}
                      className="py-1.5 text-xs font-semibold border-border/50 hover:bg-primary/5 hover:border-primary/50 transition-all duration-200"
                    >
                      Owner
                    </Button>
                  </div>
                </form>
) : (
  <form className="space-y-4" onSubmit={handleRegister}>

                  {/* Name Field */}
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
                      <Input
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-10 pr-4 py-2 glass-input bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
                        required
                      />
                    </div>
                  </div>

                  {/* Role Dropdown */}
                  {/* Club Selection (Only for Students) */}
{registerRole === "user" && (
  <div>
    <label className="text-xs font-semibold text-foreground mb-1.5 block">
      Select Club
    </label>

    <select
      value={selectedClub}
      onChange={(e) => handleClubChange(e.target.value)}
      className="w-full pl-3 pr-4 py-2 rounded-lg bg-background/50 border border-border/50 focus:border-primary/50 focus:bg-background/80 text-sm"
      required
    >
      <option value="">Choose a club</option>
      {clubs.map((club) => (
        <option key={club.id} value={club.id}>
          {club.name}
        </option>
      ))}
    </select>

    {capacityInfo && (
      <div className="mt-2 text-xs">
        <p>Capacity: {capacityInfo.maxStudents}</p>
        <p>Current: {capacityInfo.currentStudents}</p>
        <p>Remaining: {capacityInfo.remaining}</p>

        {capacityInfo.remaining === 0 && (
          <p className="text-red-500 font-semibold">Club Full</p>
        )}
      </div>
    )}
  </div>
)}

                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      User Role
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
                      <select
                        value={registerRole}
                        onChange={(e) => {
                          const val = e.target.value as "user" | "club_admin" | "super_admin";
                          // Only allow admin roles if in admin/invite context
                          if (!isInviteOrAdminContext && val !== "user") {
                            setRegisterRole("user");
                          } else {
                            setRegisterRole(val);
                          }
                        }}
                        className="w-full pl-10 pr-4 py-2 rounded-lg bg-background/50 border border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm font-medium text-foreground appearance-none cursor-pointer"
                        required
                        disabled={!isInviteOrAdminContext} // Prevent changing role in public signup
                      >
                        <option value="user">Student</option>
                        {isInviteOrAdminContext && <option value="club_admin">Club Admin</option>}
                        {isInviteOrAdminContext && <option value="super_admin">Super Admin</option>}
                      </select>
                    </div>
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        className="pl-10 pr-4 py-2 glass-input bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
                        required
                      />
                    </div>
                  </div>

                 {/* Password Field */}
<div>
  <label className="text-xs font-semibold text-foreground mb-1.5 block">
    Password
  </label>
  <div className="relative">
    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
    <Input
      type={showPassword ? "text" : "password"}
      placeholder="••••••••"
      value={registerPassword}
      onChange={(e) => setRegisterPassword(e.target.value)}
      className="pl-10 pr-10 py-2 glass-input bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
      required
    />
  </div>
</div>

{/* Confirm Password Field */}
<div>
  <label className="text-xs font-semibold text-foreground mb-1.5 block">
    Confirm Password
  </label>
  <div className="relative">
    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
    <Input
      type={showConfirmPassword ? "text" : "password"}
      placeholder="••••••••"
      value={confirmPassword}
      onChange={(e) => setConfirmPassword(e.target.value)}
      className="pl-10 pr-10 py-2 glass-input bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
      required
    />
    <button
      type="button"
      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors duration-200"
    >
      {showConfirmPassword ? (
        <EyeOff className="h-4 w-4" />
      ) : (
        <Eye className="h-4 w-4" />
      )}
    </button>
  </div>
</div>

                  {/* Create Account Button */}
                  <Button 
                    type="submit"
                    className="w-full py-2 bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/30 font-semibold text-sm transition-all duration-200" 
                   disabled={loading || capacityInfo?.remaining === 0}

                  >
                    {loading ? "Creating Account..." : "Create Account"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="glass-card border border-border/50 shadow-2xl max-h-[calc(100vh-200px)] overflow-y-auto">
            <CardHeader className="pb-3 pt-5">
              <button
                onClick={() => setShowForgotPassword(false)}
                className="flex items-center gap-2 text-primary hover:text-primary/80 text-xs font-semibold mb-2 transition-colors duration-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Login
              </button>
              <CardTitle className="text-lg font-bold">Reset Password</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Enter your email to receive a password reset link
              </p>
            </CardHeader>

            <CardContent className="pb-5">
              {!resetSent ? (
                <form className="space-y-4" onSubmit={handleForgotPassword}>
                  {/* Email Field */}
                  <div>
                    <label className="text-xs font-semibold text-foreground mb-1.5 block">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60 pointer-events-none" />
                      <Input
                        type="email"
                        placeholder="you@karunya.edu.in"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="pl-10 pr-4 py-2 glass-input bg-background/50 border-border/50 focus:border-primary/50 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
                        required
                      />
                    </div>
                  </div>

                  {/* Send Button */}
                  <Button 
                    disabled={loading} 
                    className="w-full py-2 bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/30 font-semibold text-sm transition-all duration-200"
                  >
                    {loading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </form>
              ) : (
                <div className="space-y-3 text-center">
                  <div className="flex justify-center mb-3">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                      <span className="text-lg">✓</span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold">
                    Reset link sent successfully!
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Check your email at <b>{forgotEmail}</b>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground/70 mt-4 font-medium">
          © 2025 CampusSync
        </p>
      </div>
      </div>

  );
}
