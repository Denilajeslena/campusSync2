import { useState } from "react";


const roles = [
{ id: "student", label: "Student" },
{ id: "club_head", label: "Club Leader" },
{ id: "admin", label: "Admin" },
];


export default function SignIn() {
const [role, setRole] = useState("student");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");


const handleSubmit = (e: React.FormEvent) => {
e.preventDefault();
console.log({ role, email, password });
// TODO: role-based login API
};


return (
<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
<div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
<h2 className="text-2xl font-bold text-center mb-6">Campus Event Manager</h2>


{/* Role Selector */}
<div className="flex justify-between mb-6">
{roles.map((r) => (
<button
key={r.id}
onClick={() => setRole(r.id)}
className={`flex-1 mx-1 py-2 rounded-xl text-sm font-medium transition ${
role === r.id
? "bg-indigo-600 text-white"
: "bg-gray-100 text-gray-700"
}`}
>
{r.label}
</button>
))}
</div>


<form onSubmit={handleSubmit} className="space-y-4">
<input
type="email"
placeholder={`${role === "admin" ? "Admin" : ""} Email ID`}
value={email}
onChange={(e) => setEmail(e.target.value)}
required
className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500"
/>


<input
type="password"
placeholder="Password"
value={password}
onChange={(e) => setPassword(e.target.value)}
required
className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500"
/>


<button
type="submit"
className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700"
>
Sign In as {roles.find((r) => r.id === role)?.label}
</button>
</form>
</div>
</div>
);
}