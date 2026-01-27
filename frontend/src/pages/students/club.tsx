import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Users } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

export default function ClubsPage() {
  const { clubs } = useStore();
  const [search, setSearch] = useState("");

  const filteredClubs = clubs.filter(club => 
    club.name.toLowerCase().includes(search.toLowerCase()) || 
    club.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Student Clubs</h1>
          <p className="text-muted-foreground">Join a community that shares your passion.</p>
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
        {filteredClubs.map((club) => (
          <Card key={club.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-primary/50 group">
            <div className="h-32 bg-muted relative overflow-hidden">
              <img 
                src={club.image} 
                alt={club.name} 
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
            </div>
            <CardHeader className="relative -mt-12 pt-0 px-6">
              <div className="flex justify-between items-end mb-4">
                <div className="h-20 w-20 rounded-xl bg-card shadow-lg p-1 flex items-center justify-center border border-border group-hover:border-primary/50 transition-colors">
                  <div className="w-full h-full bg-primary/10 rounded-lg flex items-center justify-center text-2xl font-bold text-primary">
                    {club.name.substring(0, 2).toUpperCase()}
                  </div>
                </div>
                <Button size="sm" variant={club.members > 100 ? "secondary" : "outline"}>
                  {club.members > 100 ? "Popular" : "Join Club"}
                </Button>
              </div>
              <CardTitle className="text-xl mb-1 glass-title-hover">{club.name}</CardTitle>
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
        ))}
      </div>
    </div>
  );
}