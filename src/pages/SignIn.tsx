import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const roles = [
	{ id: "student", label: "Student" },
	{ id: "club_head", label: "Club Leader" },
	{ id: "admin", label: "Admin" },
];

export default function SignIn() {
	const [role, setRole] = useState("student");
	const [emailUser, setEmailUser] = useState("");
	const [password, setPassword] = useState("");
	const [cardVisible, setCardVisible] = useState(false);

	// Animate card entrance
	useState(() => {
		setTimeout(() => setCardVisible(true), 100);
	}, []);

	const getDomain = () => {
		if (role === "admin") return "@karunya.edu";
		return "@karunya.edu.in";
	};

	const validate = () => {
		if (!emailUser.trim()) return false;
		if (emailUser.includes("@") || emailUser.includes(" ")) return false;
		return true;
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!validate()) {
			alert("Please enter a valid username (before @)");
			return;
		}
		const fullEmail = emailUser.trim() + getDomain();
		// TODO: Add real sign-in logic
		console.log({ role, email: fullEmail, password });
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
				<div
					className={`flex flex-col items-center justify-center w-full max-w-2xl min-h-[70vh] transition-all duration-700 ${
						cardVisible ? "opacity-100 scale-100" : "opacity-0 scale-90"
					} relative z-10`}
				>
					<Card className="glass-card w-full max-w-lg shadow-2xl border-0 animate-slide-up">
					<CardHeader className="flex flex-col items-center gap-2 pb-2">
						<CardTitle className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent animate-gradient-x">
							CampusSync
						</CardTitle>
						<div className="flex gap-2 mt-2 w-full justify-center animate-fade-in">
							{roles.map((r) => (
								<Button
									key={r.id}
									type="button"
									onClick={() => setRole(r.id)}
									variant={role === r.id ? "default" : "outline"}
									size="lg"
									className={`transition-all duration-300 shadow-md hover:scale-105 ${
										role === r.id ? "ring-2 ring-indigo-400" : ""
									}`}
								>
									{r.label}
								</Button>
							))}
						</div>
					</CardHeader>
					<CardContent className="pt-4 animate-fade-in">
						<form onSubmit={handleSubmit} className="space-y-6">
							<div className="flex items-center h-12 bg-white/60 backdrop-blur border-2 border-indigo-100 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-300 transition-all duration-300 shadow-sm rounded-md overflow-hidden">
								<Input
									type="text"
									placeholder="Email ID"
									value={emailUser}
									onChange={e => setEmailUser(e.target.value)}
									required
									className="h-12 text-lg bg-transparent border-none focus:ring-0 focus:outline-none flex-1 min-w-0"
									style={{ boxShadow: "none" }}
								/>
								<span className="px-2 text-base text-gray-600 select-none">{getDomain()}</span>
							</div>
							<Input
								type="password"
								placeholder="Password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								required
								className="h-12 text-lg bg-white/60 backdrop-blur border-2 border-indigo-100 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 transition-all duration-300 shadow-sm"
							/>
							<Button
								type="submit"
								size="xl"
								className="w-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-bold text-lg py-3 rounded-xl shadow-lg hover:scale-105 hover:from-indigo-700 hover:to-blue-600 transition-all duration-300 animate-bounce-once"
							>
								Sign In as {roles.find((r) => r.id === role)?.label}
							</Button>
							<div className="text-center mt-4 text-base text-gray-700">
								Don't have an account?{' '}
								<a href="/signup" className="text-indigo-600 hover:underline font-semibold">Sign up</a>
							</div>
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