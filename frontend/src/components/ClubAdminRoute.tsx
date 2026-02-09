import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";

interface ClubAdminRouteProps {
  children: React.ReactNode;
}

export default function ClubAdminRoute({ children }: ClubAdminRouteProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation("/auth");
    return null;
  }

  if (role !== "club_admin") {
    setLocation("/");
    return null;
  }

  return <>{children}</>;
}