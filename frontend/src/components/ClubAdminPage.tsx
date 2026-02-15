import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import ClubAdminRoute from "./ClubAdminRoute";
import { api } from "../lib/api";
import MusicClubDummyEventCard from "./MusicClubDummyEventCard";

interface Club {
  name: string;
  slug: string;
  description?: string;
}

export default function ClubAdminPage() {
  const [club, setClub] = useState<Club | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [location] = useLocation();

  // Extract slug from URL
  const slugMatch = location.match(/^\/club\/([^/]+)\/admin$/);
  const urlSlug = slugMatch ? slugMatch[1] : null;

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    api
      .get("/club-admin/my-club")
      .then((res) => {
        if (!isMounted) return;
        const clubData = res.data;
        if (urlSlug && clubData.slug !== urlSlug) {
          setError("403");
        } else {
          setClub(clubData);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.response?.data?.message || "Failed to fetch club info");
        setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [urlSlug]);

  if (loading) {
    return (
      <ClubAdminRoute>
        <div className="p-8 text-center text-lg">Loading club info...</div>
      </ClubAdminRoute>
    );
  }

  if (error === "403") {
    return (
      <ClubAdminRoute>
        <div className="p-8 text-center text-red-600 text-xl font-bold">403 Forbidden: Club slug mismatch</div>
      </ClubAdminRoute>
    );
  }

  if (error) {
    return (
      <ClubAdminRoute>
        <div className="p-8 text-center text-red-600">{error}</div>
      </ClubAdminRoute>
    );
  }

  if (!club) {
    return null;
  }

  return (
    <ClubAdminRoute>
      <div className="max-w-xl mx-auto p-8 bg-white rounded shadow">
        <h1 className="text-3xl font-bold mb-2">{club.name}</h1>
        <div className="text-gray-500 mb-4">Slug: <span className="font-mono">{club.slug}</span></div>
        <div className="text-lg">{club.description || "No description provided."}</div>
      </div>
      {/* Dummy Event Card below Create Event form */}
      <MusicClubDummyEventCard />
    </ClubAdminRoute>
  );
}
