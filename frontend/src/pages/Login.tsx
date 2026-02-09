import { useState } from "react";
import { useAuthStore } from "../lib/authStore";
import { useLocation } from "wouter";
import { loginUser } from "../services/auth";
import { ArrowLeft, Mail, Lock, Eye, EyeOff, User, Building, Calendar } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const login = useAuthStore((s) => s.login);
  const [, setLocation] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = await loginUser(email, password);
      
      login({
        token: data.token,
        user: data.user
      });

      // Role-based redirect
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    alert("Registration functionality coming soon!");
  };

  const handleDemoLogin = (role: string) => {
    if (role === "student") {
      setEmail("student@karunya.edu.in");
      setPassword("password");
    } else if (role === "club_admin") {
      setEmail("music@karunya.edu.in");
      setPassword("password");
    } else if (role === "super_admin") {
      setEmail("admin@karunya.edu.in");
      setPassword("password");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      {/* Back to Home Button */}
      <button
        onClick={() => setLocation("/")}
        className="absolute top-6 left-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl mb-4">
            <span className="text-white font-bold text-xl">CS</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to CampusSync</h1>
          <p className="text-gray-400">Your gateway to campus life and events.</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-gray-900/50 rounded-lg p-1 mb-6">
          <button
            onClick={() => setActiveTab("login")}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === "login"
                ? "bg-black text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === "register"
                ? "bg-black text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Register
          </button>
        </div>

        {/* Forms */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
          {activeTab === "login" ? (
            <>
              <h2 className="text-xl font-semibold text-white mb-2">Sign In</h2>
              <p className="text-gray-400 text-sm mb-6">Enter your credentials to continue</p>

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="sarah@karunya.edu.in"
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-12 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Sign In Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-purple-900 hover:bg-purple-800 text-white font-medium py-3 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? "Signing In..." : "Sign In"}
                  <ArrowLeft className="h-4 w-4 rotate-180" />
                </button>
              </form>

              {/* Demo Accounts */}
              <div className="mt-6">
                <p className="text-center text-sm text-gray-400 mb-4">Demo Accounts</p>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => handleDemoLogin("student")}
                    className="px-4 py-2 bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 text-sm rounded-lg transition-colors border border-gray-700"
                  >
                    Student
                  </button>
                  <button
                    onClick={() => handleDemoLogin("club_admin")}
                    className="px-4 py-2 bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 text-sm rounded-lg transition-colors border border-gray-700"
                  >
                    Club Admin
                  </button>
                  <button
                    onClick={() => handleDemoLogin("super_admin")}
                    className="px-4 py-2 bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 text-sm rounded-lg transition-colors border border-gray-700"
                  >
                    Super Admin
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-white mb-2">Create Account</h2>
              <p className="text-gray-400 text-sm mb-6">Join the campus community</p>

              <form onSubmit={handleRegister} className="space-y-4">
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      required
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@karunya.edu.in"
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      required
                    />
                  </div>
                </div>

                {/* Department Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Department</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Computer Science"
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      required
                    />
                  </div>
                </div>

                {/* Year Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Year</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      required
                    >
                      <option value="" className="bg-gray-800">Select Year</option>
                      <option value="1" className="bg-gray-800">1st Year</option>
                      <option value="2" className="bg-gray-800">2nd Year</option>
                      <option value="3" className="bg-gray-800">3rd Year</option>
                      <option value="4" className="bg-gray-800">4th Year</option>
                    </select>
                  </div>
                </div>

                {/* Sign Up Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-purple-900 hover:bg-purple-800 text-white font-medium py-3 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? "Creating Account..." : "Sign Up"}
                  <ArrowLeft className="h-4 w-4 rotate-180" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}