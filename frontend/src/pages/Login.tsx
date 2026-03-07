import { useState } from "react";
import { loginUser, registerUser } from "../services/auth";
import { useAuthStore } from "@/lib/authStore";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building,
  Phone,
  Calendar,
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

  // ===== LOGIN FIELDS =====
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginRole, setLoginRole] = useState<"user">("user");

  // ===== REGISTRATION FIELDS =====
  // Name Section
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // Contact Details
  const [registerNumber, setRegisterNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Academic Details
  const [programType, setProgramType] = useState("UG");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [registerRole, setRegisterRole] = useState<"user" | "club_admin" | "super_admin">("user");

  // Residency Type
  const [residencyType, setResidencyType] = useState<"day_scholar" | "hosteler" | "">("");
  
  // Conditional: Hosteler
  const [hostelName, setHostelName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [wardenName, setWardenName] = useState("");
  const [wardenPhoneNumber, setWardenPhoneNumber] = useState("");

  // Conditional: Day Scholar
  const [busNumber, setBusNumber] = useState("");
  const [busBoardingTime, setBusBoardingTime] = useState("");

  // Talents/Ministry Skills
  const [talents, setTalents] = useState<string[]>([]);
  const talentOptions = [
    "Preaching",
    "Singing / Worship",
    "Teaching Bible",
    "Prayer Ministry",
    "Outreach / Evangelism",
    "Media / Photography",
    "Event Organization",
  ];

  // Field of Interest
  const [interests, setInterests] = useState<string[]>([]);
  const interestOptions = [
    "Spiritual Growth",
    "Mission Work",
    "Village Outreach",
    "Youth Fellowship",
    "Worship Ministry",
    "Bible Study",
    "Community Service",
  ];

  // Spiritual Commitment
  const [spiritualCommitment, setSpiritualCommitment] = useState("");

  // Club Selection (Heritage Club)
  const [selectedClub, setSelectedClub] = useState("");
  const [capacityInfo, setCapacityInfo] = useState<any>(null);
  const [clubs, setClubs] = useState<any[]>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Tabs + forgot password
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);

  // Registration step (1 or 2)
  const [registrationStep, setRegistrationStep] = useState(1);
  const yearOptions =
    programType === "UG"
      ? ["1st Year", "2nd Year", "3rd Year", "4th Year"]
      : ["1st Year", "2nd Year", "3rd Year"];

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/clubs");
        setClubs(res.data);
        const heritageClub = res.data.find((club: any) => club.name === "Heritage Club");
        if (heritageClub) {
          setSelectedClub(heritageClub.id || heritageClub._id);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchClubs();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get("tab");

    if (tab === "register") {
      setActiveTab("register");
      setRegistrationStep(1);
    }

    if (tab === "login") {
      setActiveTab("login");
      setRegistrationStep(1);
    }
  }, [location.search]);


  // ===== LOGIN HANDLER =====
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
        user: data.user,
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
  // ===== CLUB CHANGE HANDLER =====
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

  // ===== TALENT TOGGLE =====
  const toggleTalent = (talent: string) => {
    setTalents((prev) =>
      prev.includes(talent) ? prev.filter((t) => t !== talent) : [...prev, talent]
    );
  };

  // ===== INTEREST TOGGLE =====
  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  // ===== REGISTER HANDLER =====
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!firstName.trim() || !lastName.trim()) {
      alert("Please enter your full name (First and Last name)");
      return;
    }

    if (!registerNumber.trim()) {
      alert("Please enter your register number");
      return;
    }

    if (!phoneNumber.trim()) {
      alert("Please enter your phone number");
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

    if (!yearOfStudy) {
      alert("Please select your year of study");
      return;
    }

    if (!residencyType) {
      alert("Please select your residency type");
      return;
    }

    if (residencyType === "hosteler") {
      if (!hostelName.trim() || !roomNumber.trim() || !wardenName.trim() || !wardenPhoneNumber.trim()) {
        alert("Please fill in all hostel details");
        return;
      }
    }

    if (residencyType === "day_scholar") {
      if (!busNumber.trim() || !busBoardingTime.trim()) {
        alert("Please fill in all bus details");
        return;
      }
    }

    try {
      setLoading(true);

      // Combine first and last name for name field
      const fullName = `${firstName} ${lastName}`;

      const data = await registerUser(
        fullName,
        registerEmail,
        registerPassword,
        registerRole,
        selectedClub,
        // Ministry registration fields
        firstName,
        lastName,
        registerNumber,
        phoneNumber,
        yearOfStudy,
        residencyType,
        residencyType === "hosteler" ? hostelName : undefined,
        residencyType === "hosteler" ? roomNumber : undefined,
        residencyType === "hosteler" ? wardenName : undefined,
        residencyType === "hosteler" ? wardenPhoneNumber : undefined,
        residencyType === "day_scholar" ? busNumber : undefined,
        residencyType === "day_scholar" ? busBoardingTime : undefined,
        talents,
        interests,
        spiritualCommitment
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
      const errorMsg = err.response?.data?.message || "Registration failed";
      alert(errorMsg + " ❌");
    } finally {
      setLoading(false);
    }
  };

  // ===== FORGOT PASSWORD HANDLER =====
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

  // ===== DEMO LOGIN =====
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
    <div
      className="min-h-screen flex items-center justify-center relative bg-cover bg-center"
      style={{ 
        backgroundImage: "url('/login.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      {/* Dark overlay above background image */}
      <div className="absolute inset-0 bg-black/35"></div>

      <div className="w-full max-w-xl mx-auto flex flex-col items-center justify-center p-6 relative z-10">
        {/* Tabs */}
        {!showForgotPassword && (
          <div className="flex gap-2 bg-white/80 backdrop-blur-sm rounded-xl p-1.5 mb-6 border border-white/40 shadow-lg w-full max-w-md">
            <button
              onClick={() => {
                setActiveTab("login");
                setRegistrationStep(1);
              }}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === "login"
                  ? "bg-gradient-to-r from-green-600 to-emerald-500 text-white shadow-lg"
                  : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setActiveTab("register");
                setRegistrationStep(1);
              }}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === "register"
                  ? "bg-gradient-to-r from-green-600 to-emerald-500 text-white shadow-lg"
                  : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
              }`}
            >
              Register
            </button>
          </div>
        )}

        {/* Main Card */}
        {!showForgotPassword ? (
          <Card 
            className="border border-white/40 max-h-[calc(100vh-160px)] overflow-y-auto w-full rounded-2xl"
            style={{
              background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 25px 50px rgba(0, 0, 0, 0.15)"
            }}
          >
            <CardHeader className="pb-4 pt-8 px-8">
              <CardTitle className="text-center text-2xl font-bold text-gray-800">
                {activeTab === "login" ? "Welcome Back" : (registrationStep === 1 ? "Create Account" : "Student Details")}
              </CardTitle>
              {activeTab === "register" && (
                <p className="text-center text-sm text-gray-600 mt-2">
                  Step {registrationStep} of 2
                </p>
              )}
            </CardHeader>

            <CardContent className="px-8 pb-8">
              {activeTab === "login" ? (
                // ===== LOGIN FORM =====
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
                      className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors duration-200"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {/* Sign In Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white font-semibold text-base transition-all duration-200 shadow-lg"
                  >
                    {loading ? "Logging in..." : "Sign In"}
                  </Button>

                  {/* Divider */}
                  <div className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-gray-300"></div>
                    <span className="text-sm text-gray-500 font-medium">Demo Logins</span>
                    <div className="flex-1 h-px bg-gray-300"></div>
                  </div>

                  {/* Demo Buttons */}
                  <div className="grid grid-cols-3 gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("student")}
                      className="py-2 text-sm font-medium border-gray-300 hover:bg-green-50 hover:border-green-500 hover:text-green-700 transition-all duration-200"
                    >
                      Student
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("club_admin")}
                      className="py-2 text-sm font-medium border-gray-300 hover:bg-green-50 hover:border-green-500 hover:text-green-700 transition-all duration-200"
                    >
                      Admin
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleDemoLogin("super_admin")}
                      className="py-2 text-sm font-medium border-gray-300 hover:bg-green-50 hover:border-green-500 hover:text-green-700 transition-all duration-200"
                    >
                      Owner
                    </Button>
                  </div>
                </form>
              ) : (
                // ===== REGISTER FORM (2-STEP WIZARD) =====
                <form className="space-y-5" onSubmit={(e) => {
                  e.preventDefault();
                  if (registrationStep === 1) {
                    // Validate step 1 before proceeding
                    if (!firstName.trim() || !lastName.trim()) {
                      alert("Please enter your full name (First and Last name)");
                      return;
                    }
                    if (!registerNumber.trim()) {
                      alert("Please enter your register number");
                      return;
                    }
                    if (!phoneNumber.trim()) {
                      alert("Please enter your phone number");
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
                    // Move to step 2
                    setRegistrationStep(2);
                  } else {
                    // Step 2 - submit the form
                    handleRegister(e);
                  }
                }}>
                  
                  {registrationStep === 1 ? (
                    // ===== STEP 1: PERSONAL & CONTACT INFO =====
                    <>
                      {/* First Name */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          First Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-600 pointer-events-none" />
                          <Input
                            placeholder="John"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="pl-11 pr-4 py-3 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                            required
                          />
                        </div>
                      </div>

                      {/* Last Name */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Last Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-600 pointer-events-none" />
                          <Input
                            placeholder="Doe"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="pl-11 pr-4 py-3 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                            required
                          />
                        </div>
                      </div>

                      {/* Register Number */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Register Number
                        </label>
                        <Input
                          placeholder="e.g., 22BCS001"
                          value={registerNumber}
                          onChange={(e) => setRegisterNumber(e.target.value.toUpperCase())}
                          className="pl-4 pr-4 py-3 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                          required
                        />
                      </div>

                      {/* Phone Number */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-600 pointer-events-none" />
                          <Input
                            placeholder="+91 9876543210"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            className="pl-11 pr-4 py-3 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                            required
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-600 pointer-events-none" />
                          <Input
                            type="email"
                            placeholder="you@karunya.edu.in"
                            value={registerEmail}
                            onChange={(e) => setRegisterEmail(e.target.value)}
                            className="pl-11 pr-4 py-3 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                            required
                          />
                        </div>
                      </div>

                      {/* Password */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-600 pointer-events-none" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={registerPassword}
                            onChange={(e) => setRegisterPassword(e.target.value)}
                            className="pl-11 pr-11 py-3 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-emerald-600 transition-colors duration-200"
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-600 pointer-events-none" />
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="pl-11 pr-11 py-3 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-emerald-600 transition-colors duration-200"
                          >
                            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </div>

                      {/* Next Button */}
                      <Button
                        type="submit"
                        className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white font-semibold text-base transition-all duration-200 shadow-lg mt-6"
                      >
                        Next →
                      </Button>
                    </>
                  ) : (
                    // ===== STEP 2: ACADEMIC & STUDENT DETAILS =====
                    <>
                      {/* Program Type */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Program Type
                        </label>
                        <select
                          value={programType}
                          onChange={(e) => {
                            setProgramType(e.target.value);
                            setYearOfStudy("");
                          }}
                          className="w-full pl-4 pr-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                          required
                        >
                          <option value="UG">Undergraduate (UG)</option>
                          <option value="PG">Postgraduate (PG)</option>
                        </select>
                      </div>

                      {/* Year of Study */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Year of Study
                        </label>
                        <select
                          value={yearOfStudy}
                          onChange={(e) => setYearOfStudy(e.target.value)}
                          className="w-full pl-4 pr-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                          required
                        >
                          <option value="">Select Year</option>
                          {yearOptions.map((year) => (
                            <option key={year} value={year}>
                              {year}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Residency Type */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Residency Type
                        </label>
                        <div className="flex gap-6">
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                              type="radio"
                              name="residency"
                              value="day_scholar"
                              checked={residencyType === "day_scholar"}
                              onChange={(e) => setResidencyType(e.target.value as "day_scholar")}
                              className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                              required
                            />
                            <span className="text-base font-medium text-gray-700">Day Scholar</span>
                          </label>

                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                              type="radio"
                              name="residency"
                              value="hosteler"
                              checked={residencyType === "hosteler"}
                              onChange={(e) => setResidencyType(e.target.value as "hosteler")}
                              className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
                              required
                            />
                            <span className="text-base font-medium text-gray-700">Hosteler</span>
                          </label>
                        </div>
                      </div>

                      {/* Conditional: Hosteler Details */}
                      {residencyType === "hosteler" && (
                        <div className="bg-emerald-50 p-4 rounded-lg space-y-4 border border-emerald-200">
                          <h4 className="text-sm font-bold text-emerald-900 uppercase tracking-wide">Hostel Details</h4>
                          
                          <Input
                            placeholder="Residence Name"
                            value={hostelName}
                            onChange={(e) => setHostelName(e.target.value)}
                            className="border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500"
                          />
                          <Input
                            placeholder="Room Number"
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                            className="border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500"
                          />
                          <Input
                            placeholder="Warden Name"
                            value={wardenName}
                            onChange={(e) => setWardenName(e.target.value)}
                            className="border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500"
                          />
                        </div>
                      )}

                      {/* Conditional: Day Scholar Details */}
                      {residencyType === "day_scholar" && (
                        <div className="bg-emerald-50 p-4 rounded-lg space-y-4 border border-emerald-200">
                          <h4 className="text-sm font-bold text-emerald-900 uppercase tracking-wide">Bus Details</h4>
                          
                          <Input
                            placeholder="Bus Number"
                            value={busNumber}
                            onChange={(e) => setBusNumber(e.target.value)}
                            className="border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500"
                          />
                          <Input
                            type="time"
                            placeholder="Bus Departure Time"
                            value={busBoardingTime}
                            onChange={(e) => setBusBoardingTime(e.target.value)}
                            className="border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500"
                          />
                        </div>
                      )}

                      {/* Talents */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-3 block">
                          Talents (Select all that apply)
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {["Preaching", "Singing", "Worship", "Bible Reading", "Prayer Team", "Event Organization"].map((talent) => (
                            <label key={talent} className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={talents.includes(talent)}
                                onChange={() => toggleTalent(talent)}
                                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                              />
                              <span className="text-sm text-gray-700">{talent}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Field of Interest */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-3 block">
                          Field of Interest (Select all that apply)
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {["Evangelism", "Outreach", "Worship Ministry", "Media Ministry", "Fellowship"].map((interest) => (
                            <label key={interest} className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={interests.includes(interest)}
                                onChange={() => toggleInterest(interest)}
                                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                              />
                              <span className="text-sm text-gray-700">{interest}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Faith Level */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Faith Level (Optional)
                        </label>
                        <select
                          value={spiritualCommitment}
                          onChange={(e) => setSpiritualCommitment(e.target.value)}
                          className="w-full pl-4 pr-4 py-3 rounded-lg border border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 text-base"
                        >
                          <option value="">Select Level</option>
                          <option value="beginner">Beginner</option>
                          <option value="growing">Growing in Faith</option>
                          <option value="active">Active Ministry</option>
                        </select>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-4 mt-6">
                        <Button
                          type="button"
                          onClick={() => setRegistrationStep(1)}
                          variant="outline"
                          className="flex-1 py-3 border-gray-300 hover:bg-gray-100 text-gray-700 font-semibold text-base"
                        >
                          ← Back
                        </Button>
                        <Button
                          type="submit"
                          disabled={loading}
                          className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white font-semibold text-base transition-all duration-200 shadow-lg"
                        >
                          {loading ? "Creating Account..." : "Create Account"}
                        </Button>
                      </div>
                    </>
                  )}
                </form>
              )}
            </CardContent>
          </Card>
        ) : (
          // ===== FORGOT PASSWORD CARD =====
          <Card 
            className="border border-border/30 max-h-[calc(100vh-200px)] overflow-y-auto w-full rounded-2xl"
            style={{
              background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 25px 50px rgba(0, 0, 0, 0.15)"
            }}
          >
            <CardHeader className="pb-3 pt-6 px-8">
              <button
                onClick={() => setShowForgotPassword(false)}
                className="flex items-center gap-2 text-green-600 hover:text-green-700 text-xs font-semibold mb-2 transition-colors duration-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Login
              </button>
              <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Enter your email to receive a password reset link
              </p>
            </CardHeader>

            <CardContent className="pb-8 px-8">
              {!resetSent ? (
                <form className="space-y-5" onSubmit={handleForgotPassword}>
                  {/* Email Field */}
                  <div>
                    <label className="text-sm font-semibold text-foreground mb-2 block">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-600/60 pointer-events-none" />
                      <Input
                        type="email"
                        placeholder="you@karunya.edu.in"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="pl-10 pr-4 py-3 glass-input bg-background/50 border-border/50 focus:border-emerald-500 focus:bg-background/80 transition-all duration-200 text-sm placeholder:text-muted-foreground/50"
                        required
                      />
                    </div>
                  </div>

                  {/* Send Button */}
                  <Button
                    disabled={loading}
                    className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 hover:shadow-lg hover:shadow-green-500/30 font-semibold text-sm transition-all duration-200"
                  >
                    {loading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </form>
              ) : (
                <div className="space-y-4 text-center">
                  <div className="flex justify-center mb-3">
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                      <span className="text-2xl text-green-600">✓</span>
                    </div>
                  </div>
                  <p className="text-base font-semibold">
                    Reset link sent successfully!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Check your email at <b>{forgotEmail}</b>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-white/70 mt-6 font-medium drop-shadow-md">
          © 2025 CampusSync - Heritage Club
        </p>
      </div>
    </div>
  );
}
