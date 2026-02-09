import { useState } from "react";
import {
  Save,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Camera
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function Profile() {
  const { toast } = useToast();

  const [profile, setProfile] = useState({
    name: "Arjun",
    email: "arjun@college.edu",
    phone: "9999912345",
    department: "Computer Science",
    year: "3rd Year",
    joinDate: "2023-09-15",
    location: "Engineering Block",
    bio: "Building communities through technology and collaboration."
  });

  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const handleSave = async () => {
    try {
      setLoading(true);
      await api.put("/profile", profile);

      toast({
        title: "Profile Updated",
        description: "Your profile changes have been saved successfully."
      });
    } catch (err) {
      toast({
        title: "Update Failed",
        description: "Could not update profile",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (file: File) => {
    setAvatarPreview(URL.createObjectURL(file));
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">
            Manage your personal information
          </p>
        </div>

        <Button onClick={handleSave} disabled={loading}>
          <Save className="w-4 h-4 mr-2" />
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* PROFILE INFO */}
        <div className="xl:col-span-2 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Personal Details
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* AVATAR */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center overflow-hidden">
                    {avatarPreview ? (
                      <img src={avatarPreview} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-muted-foreground" />
                    )}
                  </div>

                  <label className="absolute -bottom-2 -right-2 cursor-pointer">
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) =>
                        e.target.files && handleAvatarChange(e.target.files[0])
                      }
                    />
                    <Button size="icon" className="rounded-full w-8 h-8">
                      <Camera className="w-4 h-4" />
                    </Button>
                  </label>
                </div>

                <div>
                  <h3 className="font-semibold">{profile.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {profile.department} • {profile.year}
                  </p>
                  <Badge className="mt-2">Club Admin</Badge>
                </div>
              </div>

              {/* FORM */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <InputField label="Full Name" value={profile.name}
                  onChange={(v) => setProfile({ ...profile, name: v })} />
                <InputField label="Email" value={profile.email}
                  onChange={(v) => setProfile({ ...profile, email: v })} />
                <InputField label="Phone" value={profile.phone}
                  onChange={(v) => setProfile({ ...profile, phone: v })} />
                <InputField label="Department" value={profile.department}
                  onChange={(v) => setProfile({ ...profile, department: v })} />
              </div>

              <textarea
                className="w-full bg-background border border-border rounded-lg p-3 resize-none"
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                placeholder="Short bio"
              />
            </CardContent>
          </Card>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Account Info</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 text-sm">
              <InfoRow icon={Calendar} label="Joined"
                value={new Date(profile.joinDate).toLocaleDateString()} />
              <InfoRow icon={MapPin} label="Location" value={profile.location} />
              <InfoRow icon={Phone} label="Contact" value={profile.phone} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* --------- SMALL HELPERS ---------- */

function InputField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value
}: any) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <div>
        <p className="text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
