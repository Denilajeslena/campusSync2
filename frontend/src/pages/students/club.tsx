import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Users, ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";
import { useState, useMemo } from "react";

/* ================= HELPERS ================= */

const findClubBySlug = (clubs: any[], slug: string) => {
  return clubs.find((c) => {
    const s = c.name.toLowerCase().replace(/\s+/g, "-");
    return s === slug || c.id === slug;
  });
};

/* ================= PAGE ================= */

export default function StudentClubPage() {
  const { clubs } = useStore();
  const [match, params] = useRoute("/clubs/:slug") as any;
  const slug = params ? (params.slug || '') : '';

  if (match && slug) {
    return <ClubDetailsView slug={slug} clubs={clubs} />;
  }

  return <ClubListView clubs={clubs} />;
}

/* ================= LIST VIEW ================= */

function ClubListView({ clubs }: { clubs: any[] }) {
  const [search, setSearch] = useState("");

  const filteredClubs = useMemo(() => {
    return clubs.filter(
      (club) =>
        (club.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (club.description || "")
          .toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [clubs, search]);

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Student Clubs</h1>
          <p className="text-muted-foreground">
            Join a community that shares your passion.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search clubs..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClubs.length > 0 ? (
          filteredClubs.map((club) => {
            const safeSlug = club.name.toLowerCase().replace(/\s+/g, "-");

            return (
              <Link key={club.id} href={`/clubs/${safeSlug}`}>
                <Card className="cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-xl hover:border-primary/50 group">
                  <div className="h-32 bg-muted relative overflow-hidden">
                    <img
                      src={club.image}
                      alt={club.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=1000&auto=format&fit=crop";
                      }}
                      className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                  </div>

                  <CardHeader className="relative -mt-12 pt-0 px-6">
                    <div className="flex justify-between items-end mb-4">
                      <div className="h-20 w-20 rounded-xl bg-card shadow-lg p-1 flex items-center justify-center border border-border group-hover:border-primary/50">
                        <div className="w-full h-full bg-primary/10 rounded-lg flex items-center justify-center text-2xl font-bold text-primary">
                          {club.name.substring(0, 2).toUpperCase()}
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant={club.members > 100 ? "secondary" : "outline"}
                      >
                        {club.members > 100 ? "Popular" : "View Club"}
                      </Button>
                    </div>

                    <CardTitle className="text-xl mb-1">
                      {club.name}
                    </CardTitle>
                    <Badge variant="outline">{club.category}</Badge>
                  </CardHeader>

                  <CardContent className="px-6 pb-6">
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                      {club.description}
                    </p>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="h-4 w-4 mr-2" />
                      {club.members} active members
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center glass-card rounded-2xl border-dashed border-white/10">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Clubs Found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search terms.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= DETAILS VIEW ================= */

function ClubDetailsView({
  slug,
  clubs,
}: {
  slug: string;
  clubs: any[];
}) {
  const club = findClubBySlug(clubs, slug);

  if (!club) {
    return (
      <div className="container mx-auto p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Club Not Found</h1>
        <Link href="/clubs">
          <Button>Back to Clubs</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <Link href="/clubs">
        <Button variant="ghost" className="pl-0">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Clubs
        </Button>
      </Link>

      <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden">
        <img
          src={club.image}
          alt={club.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-8">
          <div className="text-foreground">
            <Badge className="mb-4 bg-primary text-primary-foreground">
              {club.category}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              {club.name}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              {club.description}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>About the Club</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {club.description} Welcome to the {club.name}! We represent the{" "}
                {club.category} community on campus. Join us to participate in
                events, workshops, and meet like-minded peers.
              </p>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Club Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Members</span>
                <span className="font-bold">{club.members}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category</span>
                <span className="font-medium">{club.category}</span>
              </div>
              <Button className="w-full">Join Club</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
