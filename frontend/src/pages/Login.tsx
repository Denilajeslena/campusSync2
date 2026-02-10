import { useState } from "react";
import { loginUser } from "../services/auth";
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const data = await loginUser(email, password);

      // save token
      localStorage.setItem("token", data.token);

      alert("Login successful ✅");
      console.log("Logged in user:", data.user);

      // later you can navigate based on role
      // example:
      // if (data.user.role === "student") navigate("/students");
    } catch (err: any) {
      alert(err.response?.data?.message || "Login failed ❌");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Simulate forgot password API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setResetSent(true);
      setTimeout(() => {
        setResetSent(false);
        setShowForgotPassword(false);
        setForgotEmail("");
      }, 3000);
    } catch (err) {
      alert("Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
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
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="glass-input pl-10 transition-all duration-300"
                      required
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-2 animate-fade-in-up opacity-0" style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}>
                  <label className="text-sm font-medium text-foreground">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="glass-input pl-10 pr-10 transition-all duration-300"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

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
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all duration-300 animate-fade-in-up opacity-0"
                    style={{ animationDelay: "0.3s", animationFillMode: "forwards" }}
                  >
                    {loading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </form>
              ) : (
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
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6 animate-fade-in-up opacity-0" style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}>
          © 2025 CampusSync. All rights reserved.
        </p>
      </div>
    </div>
  );
}
