import { useAuthStore } from "@/lib/authStore";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useState } from "react";

/* =======================
   SCHEMAS
======================= */

const authSchema = z.object({
  email: z.string().email({ message: "Invalid email" }),
  password: z.string().min(6, { message: "Min 6 characters" }),
});

const registerSchema = z
  .object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/* =======================
   COMPONENT
======================= */

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuthStore();
  const { toast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const loginForm = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  /* =======================
     LOGIN HANDLER
  ======================= */

  function onLoginSubmit(values: z.infer<typeof authSchema>) {
    setLoginError("");
    console.log('🔄 Login form submitted with values:', values);
    console.log('🌐 API baseURL:', import.meta.env.VITE_API_URL);
    
    api.post('/auth/login', {
      email: values.email,
      password: values.password
    })
    .then((response) => {
      console.log('✅ Login API success:', response.data);
      const { token, user } = response.data;
      
      if (!token || !user) {
        console.error('❌ Invalid response format:', response.data);
        throw new Error('Invalid response format');
      }
      
      // Store token in localStorage
      localStorage.setItem('token', token);
      console.log('💾 Token stored in localStorage');
      
      // Store user in authStore
      login({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          club: user.club,
          clubSlug: user.clubSlug
        }
      });
      console.log('👤 User stored in authStore:', user);

      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });

      // Navigate based on role
      const redirectPath = user.role === "club_admin" ? `/club/${user.clubSlug}/admin/dashboard` : 
                          user.role === "super_admin" ? "/super-admin/dashboard" : 
                          "/dashboard";
      
      console.log('🔄 Redirecting to:', redirectPath);
      setLocation(redirectPath);
    })
    .catch((error) => {
      console.error('❌ Login API error:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error config:', error.config);
      
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Login failed. Please try again.";
      
      setLoginError(errorMessage);
      
      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive"
      });
    });
  }

  /* =======================
     FORGOT PASSWORD HANDLER
  ======================= */

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    try {
      setResetLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setResetSent(true);
      toast({
        title: "Email Sent",
        description: `Password reset link sent to ${forgotEmail}`,
      });
      setTimeout(() => {
        setResetSent(false);
        setShowForgotPassword(false);
        setForgotEmail("");
      }, 3000);
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to send reset link",
        variant: "destructive"
      });
    } finally {
      setResetLoading(false);
    }
  }

  /* =======================
     REGISTER HANDLER
  ======================= */

  function onRegisterSubmit(values: z.infer<typeof registerSchema>) {
    api.post('/auth/register', {
      name: values.name,
      email: values.email,
      password: values.password
    })
    .then((response) => {
      const { token, user } = response.data;
      
      // Store token in localStorage
      localStorage.setItem('token', token);
      
      // Store user in authStore
      login({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          club: user.club,
          clubSlug: user.clubSlug
        }
      });

      toast({
        title: "Account Created!",
        description: "Welcome to CampusSync!",
      });

      setLocation("/student/scan");
    })
    .catch((error) => {
      toast({
        title: "Registration Failed",
        description: error.response?.data?.message || "Registration failed",
      });
    });
  }

  /* =======================
     UI
  ======================= */

  return (
    <div className="h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Back Button */}
      <Button
        variant="ghost"
        className="fixed top-6 left-6 z-20 gap-2 text-gray-400 hover:text-white"
        onClick={() => setLocation("/")}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Button>

      {/* Mesh Gradient */}
      <div className="absolute inset-0 mesh-gradient opacity-30" />

      {/* Glow Orbs */}
      <div className="absolute top-[-10%] right-[-5%] w-[520px] h-[520px] bg-primary/20 rounded-full blur-[140px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[520px] h-[520px] bg-secondary/20 rounded-full blur-[140px] animate-pulse pointer-events-none" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-white font-bold text-2xl shadow-2xl mb-3">
            CS
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Welcome to CampusSync
          </h1>
          <p className="text-gray-400">
            Your gateway to campus life and events.
          </p>
        </div>

        <Tabs defaultValue="login">
          <TabsList className="grid w-full grid-cols-2 mb-4 glass-card border-white/10">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>

          {/* ================= LOGIN ================= */}
          <TabsContent value="login">
            <Card className="glass-card border-white/10 shadow-2xl">
              <CardHeader>
                <CardTitle>Sign In</CardTitle>
                <CardDescription>
                  Enter your credentials to continue
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                <Form {...loginForm}>
                  <form
                    onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                    className="space-y-3"
                  >
                    <FormField
                      control={loginForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                              <Input
                                {...field}
                                className="pl-9 bg-white/5 border-white/10"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                              <Input
                                type={showPassword ? "text" : "password"}
                                {...field}
                                className="pl-9 pr-10 bg-white/5 border-white/10"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowPassword(!showPassword)
                                }
                                className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Error Message Display */}
                    {loginError && (
                      <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm p-3 rounded-lg flex items-center gap-2 animate-wiggle">
                        <span>⚠️</span>
                        <span>{loginError}</span>
                      </div>
                    )}

                    {/* Forgot Password Link */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setShowForgotPassword(true)}
                        className="text-xs text-primary hover:text-primary/80 transition-colors font-medium hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full"
                    >
                      Sign In <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                </Form>
              </CardContent>

              {/* Demo Accounts */}
              <CardFooter className="flex flex-col gap-3">
                <p className="text-xs text-gray-400 text-center">
                  Demo Accounts
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      loginForm.setValue(
                        "email",
                        "student@karunya.edu.in"
                      );
                      loginForm.setValue("password", "password");
                      setLoginError("");
                    }}
                  >
                    Student
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      loginForm.setValue(
                        "email",
                        "nature@demo.com"
                      );
                      loginForm.setValue("password", "password");
                      setLoginError("");
                    }}
                  >
                    Club Admin
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      loginForm.setValue(
                        "email",
                        "admin@karunya.edu.in"
                      );
                      loginForm.setValue("password", "password");
                      setLoginError("");
                    }}
                  >
                    Super Admin
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* ================= REGISTER ================= */}
          <TabsContent value="register">
            <Card className="glass-card border-white/10 shadow-2xl">
              <CardHeader>
                <CardTitle>Create Account</CardTitle>
                <CardDescription>
                  Join CampusSync today
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Form {...registerForm}>
                  <form
                    onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                    className="space-y-3"
                  >
                    <FormField
                      control={registerForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              type={showRegPassword ? "text" : "password"}
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={registerForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input
                              type={
                                showConfirmPassword
                                  ? "text"
                                  : "password"
                              }
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full">
                      Create Account
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="glass-card border-white/10 shadow-2xl w-full max-w-md animate-scale-in">
              <CardHeader>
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
                <CardTitle>Reset Password</CardTitle>
                <CardDescription>
                  {resetSent
                    ? "Check your email for a password reset link"
                    : "Enter your email address and we'll send you a link to reset your password"}
                </CardDescription>
              </CardHeader>

              <CardContent>
                {!resetSent ? (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-2">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          className="pl-9 bg-white/5 border-white/10"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={resetLoading}
                      className="w-full"
                    >
                      {resetLoading ? "Sending..." : "Send Reset Link"}
                    </Button>
                  </form>
                ) : (
                  <div className="text-center space-y-4">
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
          </div>
        )}
      </div>
    </div>
  );
}
