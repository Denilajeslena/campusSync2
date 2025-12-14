import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectTrigger,
	SelectValue,
	SelectContent,
	SelectItem,
} from "@/components/ui/select";
import { Eye, EyeOff } from "lucide-react";

const departments = [
	"Computer Science",
	"ECE",
	"Mechanical",
	"Civil",
	"Biotechnology",
	"EEE",
	"Aerospace",
	"Biomedical",
    "Agriculture",
    "Media",
    "Other"
];
const years = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

export default function SignUp() {
	const [name, setName] = useState("");
	const [emailUser, setEmailUser] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [department, setDepartment] = useState("");
	const [year, setYear] = useState("");
	const [errors, setErrors] = useState<{ [k: string]: string }>({});

	const validate = () => {
		const errs: { [k: string]: string } = {};
		if (!name.trim()) errs.name = "Name is required";
		if (!emailUser.trim()) errs.email = "Email is required";
		if (emailUser.includes("@") || emailUser.includes(" ")) errs.email = "Type only your username (before @)";
		if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=[\]{};':\"\\|,.<>/?]).{8,}$/.test(password))
			errs.password = "Password must be 8+ chars, include upper, lower, symbol";
		if (password !== confirmPassword) errs.confirm = "Passwords do not match";
		if (!department) errs.department = "Select department";
		if (!year) errs.year = "Select year";
		setErrors(errs);
		return Object.keys(errs).length === 0;
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (validate()) {
			// TODO: handle sign up
			const fullEmail = emailUser.trim() + "@karunya.edu.in";
			alert("Sign up successful!\n" + fullEmail);
		}
	};

	return (
			<div
				className="min-h-screen w-full flex items-center justify-center relative animate-fade-in"
				style={{
					backgroundImage: `url('/src/assets/stock_images/university_campus_bu_9aae28f3.jpg')`,
					backgroundSize: 'cover',
					backgroundPosition: 'center',
				}}
			>
				<div className="absolute inset-0 bg-gradient-to-br from-blue-100/80 via-indigo-100/80 to-indigo-200/80 dark:from-[#1e293b]/80 dark:to-[#312e81]/80 z-0" />
				<div className="flex flex-col items-center justify-center w-full max-w-2xl min-h-[70vh] transition-all duration-700 opacity-100 scale-100 relative z-10">
					<Card className="glass-card w-full max-w-lg shadow-2xl border-0 animate-slide-up">
					<CardHeader className="flex flex-col items-center gap-2 pb-2">
						<CardTitle className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent animate-gradient-x">
							Sign Up
						</CardTitle>
					</CardHeader>
					<CardContent className="pt-4 animate-fade-in">
						<form onSubmit={handleSubmit} className="space-y-5">
							<div>
								<Input
									type="text"
									placeholder="Full Name"
									value={name}
									onChange={e => setName(e.target.value)}
									required
									className="h-12 text-base font-normal bg-white/60 backdrop-blur border-2 border-indigo-100 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 transition-all duration-300 shadow-sm"
								/>
								{errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
							</div>
							<div>
								<div className="flex items-center h-12 bg-white/60 backdrop-blur border-2 border-indigo-100 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-300 transition-all duration-300 shadow-sm rounded-md overflow-hidden">
									<Input
										type="text"
										placeholder="Email ID"
										value={emailUser}
										onChange={e => setEmailUser(e.target.value)}
										required
										className="h-12 text-base font-normal bg-transparent border-none focus:ring-0 focus:outline-none flex-1 min-w-0"
										style={{ boxShadow: "none" }}
									/>
									<span className="px-2 text-base text-gray-600 select-none">@karunya.edu.in</span>
								</div>
								{errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
							</div>
							<div className="relative">
								<Input
									type={showPassword ? "text" : "password"}
									placeholder="Create Password"
									value={password}
									onChange={e => setPassword(e.target.value)}
									required
									className="h-12 text-base font-normal pr-12 bg-white/60 backdrop-blur border-2 border-indigo-100 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 transition-all duration-300 shadow-sm"
								/>
								<span className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500" onClick={() => setShowPassword(v => !v)}>
									{showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
								</span>
								{errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
							</div>
							<div className="relative">
								<Input
									type={showConfirm ? "text" : "password"}
									placeholder="Confirm Password"
									value={confirmPassword}
									onChange={e => setConfirmPassword(e.target.value)}
									required
									className="h-12 text-base font-normal pr-12 bg-white/60 backdrop-blur border-2 border-indigo-100 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 transition-all duration-300 shadow-sm"
								/>
								<span className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500" onClick={() => setShowConfirm(v => !v)}>
									{showConfirm ? <EyeOff size={22} /> : <Eye size={22} />}
								</span>
								{errors.confirm && <p className="text-red-500 text-xs mt-1">{errors.confirm}</p>}
							</div>
							<div>
								<Select value={department} onValueChange={setDepartment}>
									<SelectTrigger className="h-12 text-base font-normal bg-white/60 backdrop-blur border-2 border-indigo-100 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 transition-all duration-300 shadow-sm">
										<SelectValue placeholder="Select Department" />
									</SelectTrigger>
									<SelectContent>
										{departments.map(dep => (
											<SelectItem key={dep} value={dep}>{dep}</SelectItem>
										))}
									</SelectContent>
								</Select>
								{errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
							</div>
							<div>
								<Select value={year} onValueChange={setYear}>
									<SelectTrigger className="h-12 text-base font-normal bg-white/60 backdrop-blur border-2 border-indigo-100 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 transition-all duration-300 shadow-sm">
										<SelectValue placeholder="Select Year" />
									</SelectTrigger>
									<SelectContent>
										{years.map(y => (
											<SelectItem key={y} value={y}>{y}</SelectItem>
										))}
									</SelectContent>
								</Select>
								{errors.year && <p className="text-red-500 text-xs mt-1">{errors.year}</p>}
							</div>
							<Button
								type="submit"
								size="xl"
								className="w-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-bold text-lg py-3 rounded-xl shadow-lg hover:scale-105 hover:from-indigo-700 hover:to-blue-600 transition-all duration-300 animate-bounce-once mt-2"
							>
								Sign Up
							</Button>
						</form>
					</CardContent>
				</Card>
			</div>
			<style>{`
				@keyframes fade-in {
					from { opacity: 0; }
					to { opacity: 1; }
				}
				.animate-fade-in {
					animation: fade-in 1s cubic-bezier(0.4,0,0.2,1) both;
				}
				@keyframes slide-up {
					from { transform: translateY(40px); opacity: 0; }
					to { transform: translateY(0); opacity: 1; }
				}
				.animate-slide-up {
					animation: slide-up 0.8s cubic-bezier(0.4,0,0.2,1) both;
				}
				@keyframes gradient-x {
					0%, 100% { background-position: 0% 50%; }
					50% { background-position: 100% 50%; }
				}
				.animate-gradient-x {
					background-size: 200% 200%;
					animation: gradient-x 3s ease-in-out infinite;
				}
				@keyframes bounce-once {
					0% { transform: scale(1); }
					20% { transform: scale(1.08); }
					40% { transform: scale(0.97); }
					60% { transform: scale(1.03); }
					80% { transform: scale(0.99); }
					100% { transform: scale(1); }
				}
				.animate-bounce-once {
					animation: bounce-once 0.7s 1;
				}
			`}</style>
		</div>
	);
}
