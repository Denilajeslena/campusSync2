import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User2, Mail, Building2, Hash, GraduationCap, Pencil, Save, X, ImagePlus, Lock } from "lucide-react";
// Dummy recent activity data
const RECENT_ACTIVITY = [
  { id: 1, type: "Event Registered", detail: "AI Hackathon 2025", date: "2025-12-10" },
  { id: 2, type: "Profile Updated", detail: "Changed department to ECE", date: "2025-12-01" },
  { id: 3, type: "Attended", detail: "Blood Donation Camp", date: "2025-11-28" },
];
function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden mb-6">
      <div
        className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 transition-all duration-500"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
function ChangePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-950 rounded-2xl shadow-2xl max-w-md w-full p-8 relative border border-white/10 animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"><X className="w-6 h-6" /></button>
        <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2"><Lock className="w-5 h-5" /> Change Password</h2>
        {success ? (
          <div className="text-green-400 font-semibold mb-4">Password changed successfully!</div>
        ) : (
          <form onSubmit={e => {
            e.preventDefault();
            setError("");
            if (!current || !next || !confirm) {
              setError("All fields are required.");
              return;
            }
            if (next.length < 6) {
              setError("New password must be at least 6 characters.");
              return;
            }
            if (next !== confirm) {
              setError("Passwords do not match.");
              return;
            }
            setSuccess(true);
            setTimeout(() => { setSuccess(false); onClose(); }, 1200);
          }} className="space-y-4">
            <div>
              <Label className="text-gray-400">Current Password</Label>
              <Input type="password" value={current} onChange={e => setCurrent(e.target.value)} className="mt-1" required />
            </div>
            <div>
              <Label className="text-gray-400">New Password</Label>
              <Input type="password" value={next} onChange={e => setNext(e.target.value)} className="mt-1" required />
            </div>
            <div>
              <Label className="text-gray-400">Confirm New Password</Label>
              <Input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} className="mt-1" required />
            </div>
            {error && <div className="text-red-400 text-sm font-medium mt-1">{error}</div>}
            <div className="flex justify-end gap-3 mt-4">
              <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
              <Button type="submit" className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-foreground">Change Password</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
import React, { useState } from "react";

const DEPARTMENTS = [
  "Computer Science",
  "ECE",
  "EEE",
  "Mechanical",
  "Civil",
  "Biotechnology",
  "Food Technology",
  "Aerospace",
  "Media",
  "English",
  "Management",
];

const initialProfile = {
  name: "Alex Rivera",
  emailPrefix: "alex",
  department: "Computer Science",
  year: 3,
  registerNumber: "CS2023001",
  avatar: "",
};

export default function Profile() {
  const storeUser = useStore((s) => s.currentUser);
  if (!storeUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950">
        <div className="max-w-md w-full px-6 py-12 bg-white/5 rounded-2xl shadow-xl border border-white/10 text-center">
          <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">Not Signed In</h2>
          <p className="text-gray-300 mb-6">Please sign in to view your profile.</p>
          <a href="/auth" className="inline-block px-6 py-2 rounded-lg bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-foreground font-semibold shadow hover:scale-105 transition-transform">Go to Login</a>
        </div>
      </div>
    );
  }

  // Profile completion calculation (dummy logic)
  const [showChangePassword, setShowChangePassword] = React.useState(false);
  const [profile, setProfile] = React.useState({
    name: storeUser.name || initialProfile.name,
    emailPrefix: storeUser.email ? storeUser.email.replace(/@karunya\.edu\.in$/, "") : initialProfile.emailPrefix,
    department: storeUser.department || initialProfile.department,
    year: storeUser.year || initialProfile.year,
    registerNumber: initialProfile.registerNumber,
    avatar: initialProfile.avatar,
  });
  const [editMode, setEditMode] = React.useState(false);
  const [tempProfile, setTempProfile] = React.useState(profile);
  const [avatarPreview, setAvatarPreview] = React.useState(profile.avatar);
  const [regError, setRegError] = React.useState("");
  const completion = [profile.name, profile.emailPrefix, profile.department, profile.year, profile.registerNumber].filter(Boolean).length;
  const percent = Math.round((completion / 5) * 100);

  const handleEdit = () => {
    setAvatarPreview(profile.avatar);
    setTempProfile(profile);
    setRegError("");
    setEditMode(true);
  };
  const handleCancel = () => {
    setEditMode(false);
    setRegError("");
  };
  const handleSave = () => {
    // Register number validation: e.g., must be CS/EC/ME + 7 digits
    if (!/^([A-Z]{2,4})\d{5,8}$/i.test(tempProfile.registerNumber)) {
      setRegError("Enter a valid register number (e.g., CS2023001)");
      return;
    }
    setProfile(tempProfile);
    setEditMode(false);
    setRegError("");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAvatarPreview(ev.target?.result as string);
        setTempProfile((p) => ({ ...p, avatar: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-16 flex flex-col items-center">
      <div className="max-w-xl w-full px-4">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent mb-2">
            My Profile
          </h1>
          <p className="text-gray-400 text-lg font-medium">
            Manage your personal details
          </p>
        </div>

        {/* Profile Completion Progress */}
        <ProgressBar percent={percent} />

        {/* Profile Card */}
        <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl transition-all duration-300 hover:shadow-[0_0_32px_0_rgba(139,92,246,0.15)] hover:border-indigo-400/30 group mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col items-center mb-8">
              <div className="relative w-24 h-24 mb-2">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border-4 border-indigo-500 shadow-lg bg-zinc-900"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold bg-zinc-900 border-4 border-indigo-500 shadow-lg text-indigo-300 select-none">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                )}
                {editMode && (
                  <label className="absolute bottom-0 right-0 bg-indigo-600 rounded-full p-2 cursor-pointer hover:bg-indigo-700 transition-colors shadow-md">
                    <ImagePlus className="w-5 h-5 text-foreground" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                  </label>
                )}
              </div>
            </div>
            {!editMode ? (
              <div className="space-y-6 transition-all duration-300">
                <div className="flex flex-col gap-4">
                  <ProfileRow icon={<User2 />} label="Name" value={profile.name} />
                  <ProfileRow icon={<Mail />} label="Email" value={`${profile.emailPrefix}@karunya.edu.in`} />
                  <ProfileRow icon={<Building2 />} label="Department" value={profile.department} />
                  <ProfileRow icon={<GraduationCap />} label="Year" value={profile.year?.toString() || "-"} />
                  <ProfileRow icon={<Hash />} label="Register Number" value={profile.registerNumber} />
                </div>
                <div className="flex justify-between mt-6 gap-2">
                  <Button onClick={handleEdit} className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-foreground shadow-lg hover:scale-105">
                    <Pencil className="mr-2" /> Edit Profile
                  </Button>
                  <Button onClick={() => setShowChangePassword(true)} variant="secondary" className="flex items-center">
                    <Lock className="mr-2" /> Change Password
                  </Button>
                </div>
                      {/* Recent Activity Section */}
                      <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-xl transition-all duration-300 hover:shadow-[0_0_24px_0_rgba(139,92,246,0.10)] hover:border-indigo-400/20 group mt-10">
                        <CardContent className="p-6">
                          <h2 className="text-lg font-bold text-foreground mb-4">Recent Activity</h2>
                          <ul className="divide-y divide-white/10">
                            {RECENT_ACTIVITY.map(act => (
                              <li key={act.id} className="py-3 flex items-center gap-4">
                                <span className="w-2 h-2 rounded-full bg-gradient-to-br from-purple-400 via-indigo-400 to-blue-400 inline-block" />
                                <span className="text-gray-300 font-medium">{act.type}</span>
                                <span className="text-gray-400">{act.detail}</span>
                                <span className="ml-auto text-xs text-gray-500">{act.date}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      {/* Change Password Modal */}
                      <ChangePasswordModal open={showChangePassword} onClose={() => setShowChangePassword(false)} />
              </div>
            ) : (
              <form
                className="space-y-6 transition-all duration-300"
                onSubmit={e => {
                  e.preventDefault();
                  handleSave();
                }}
              >
                <ProfileEditRow
                  icon={<User2 />} label="Name" value={tempProfile.name}
                  onChange={v => setTempProfile(p => ({ ...p, name: v }))}
                />
                <ProfileEditRow
                  icon={<Mail />} label="Email" value={tempProfile.emailPrefix}
                  onChange={v => setTempProfile(p => ({ ...p, emailPrefix: v.replace(/[^a-zA-Z0-9.]/g, "") }))}
                  postfix="@karunya.edu.in"
                />
                <ProfileEditRow
                  icon={<Building2 />} label="Department" value={tempProfile.department}
                  onChange={v => setTempProfile(p => ({ ...p, department: v }))}
                  type="select"
                  options={DEPARTMENTS}
                />
                <ProfileEditRow
                  icon={<GraduationCap />} label="Year" value={tempProfile.year?.toString() || ""}
                  onChange={v => setTempProfile(p => ({ ...p, year: Number(v) }))}
                  type="number"
                />
                <ProfileEditRow
                  icon={<Hash />} label="Register Number" value={tempProfile.registerNumber}
                  onChange={v => setTempProfile(p => ({ ...p, registerNumber: v.toUpperCase() }))}
                />
                {regError && <div className="text-red-400 text-sm font-medium mt-1">{regError}</div>}
                <div className="flex justify-end gap-3 mt-6">
                  <Button type="button" variant="secondary" onClick={handleCancel} className="flex items-center">
                    <X className="mr-2" /> Cancel
                  </Button>
                  <Button type="submit" className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-foreground shadow-lg hover:scale-105">
                    <Save className="mr-2" /> Save Changes
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProfileRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-indigo-400">{icon}</span>
      <span className="w-32 text-gray-400 font-medium">{label}</span>
      <span className="flex-1 text-foreground font-semibold">{value}</span>
    </div>
  );
}

function ProfileEditRow({ icon, label, value, onChange, type = "text", postfix, options }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  postfix?: string;
  options?: string[];
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-indigo-400">{icon}</span>
      <Label className="w-32 text-gray-400 font-medium">{label}</Label>
      {type === "select" && options ? (
        <select
          className="flex-1 text-foreground bg-zinc-900 border-white/10 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40 rounded-md px-3 py-2"
          value={value}
          onChange={e => onChange(e.target.value)}
          required
        >
          <option value="">Select</option>
          {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : (
        <div className="flex-1 flex items-center">
          <Input
            className="flex-1 text-foreground bg-zinc-900 border-white/10 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/40"
            value={value}
            onChange={e => onChange(e.target.value)}
            type={type}
            required
          />
          {postfix && <span className="ml-2 text-gray-400">{postfix}</span>}
        </div>
      )}
    </div>
  );
}
