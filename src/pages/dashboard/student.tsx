import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Ticket, QrCode, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import QRCode from "react-qr-code";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function StudentDashboard() {
  const { currentUser, events } = useStore();
  
  // Mock registered events (in a real app this would be a join table)
  const myEvents = events.filter(e => e.registered % 2 !== 0 || e.id === 'e1'); // Randomish subset + e1
  const upcomingEvents = myEvents.filter(e => new Date(e.date) > new Date());
  const pastEvents = myEvents.filter(e => new Date(e.date) <= new Date());

  // Note: currentUser check is handled by parent wrapper in unified dashboard
  // keeping it robust though
  if (!currentUser) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">My Schedule</h2>
          <p className="text-muted-foreground">Manage your upcoming events and tickets.</p>
        </div>
        <Button variant="outline" className="gap-2">
          <Calendar className="h-4 w-4" /> Sync to Calendar
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card md:col-span-2">
          <CardHeader>
            <CardTitle>My Schedule</CardTitle>
            <CardDescription>Upcoming events you've registered for.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upcoming" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="upcoming">Upcoming ({upcomingEvents.length})</TabsTrigger>
                <TabsTrigger value="past">Past ({pastEvents.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="upcoming" className="space-y-4">
                {upcomingEvents.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground border border-dashed rounded-lg">
                    No upcoming events. Go explore!
                  </div>
                ) : (
                  upcomingEvents.map(event => (
                    <div key={event.id} className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors group">
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center justify-center w-16 h-16 bg-primary/10 rounded-lg text-primary">
                          <span className="text-xs font-bold uppercase">{format(new Date(event.date), 'MMM')}</span>
                          <span className="text-2xl font-bold">{format(new Date(event.date), 'd')}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-lg group-hover:text-primary transition-colors">{event.title}</h4>
                          <div className="flex items-center text-sm text-muted-foreground gap-3 mt-1">
                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {format(new Date(event.date), 'h:mm a')}</span>
                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {event.location}</span>
                          </div>
                        </div>
                      </div>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="secondary" className="gap-2">
                            <QrCode className="h-4 w-4" /> Ticket
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md text-center">
                          <DialogHeader>
                            <DialogTitle>Event Ticket</DialogTitle>
                            <DialogDescription>Show this QR code at the entrance.</DialogDescription>
                          </DialogHeader>
                          <div className="flex flex-col items-center justify-center p-6 space-y-4">
                            <div className="bg-white p-4 rounded-xl shadow-inner">
                              <QRCode value={`ticket:${event.id}:${currentUser.id}`} size={200} />
                            </div>
                            <div className="space-y-1">
                              <h3 className="font-bold text-xl">{event.title}</h3>
                              <p className="text-sm text-muted-foreground">{format(new Date(event.date), 'PPPP • p')}</p>
                              <p className="text-sm text-muted-foreground">{event.location}</p>
                            </div>
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 px-4 py-1">
                              Confirmed • Admit One
                            </Badge>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="past" className="space-y-4">
                {pastEvents.map(event => (
                  <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg opacity-75">
                    <div className="flex gap-4 items-center">
                      <div className="h-12 w-12 bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">{format(new Date(event.date), 'PPP')}</p>
                      </div>
                    </div>
                    <Badge variant="secondary">Attended</Badge>
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="glass-card bg-primary text-primary-foreground border-none">
            <CardHeader>
              <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-4xl font-bold">{myEvents.length}</span>
                <p className="text-xs text-primary-foreground/70">Events Joined</p>
              </div>
              <div className="space-y-1">
                <span className="text-4xl font-bold">{pastEvents.length}</span>
                <p className="text-xs text-primary-foreground/70">Attended</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recommended</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {events.filter(e => !myEvents.includes(e)).slice(0, 2).map(event => (
                <div key={event.id} className="flex gap-3 items-start">
                  <img src={event.image} alt={event.title} className="h-16 w-16 rounded-md object-cover" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium line-clamp-1">{event.title}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(event.date), 'MMM d')}</p>
                    <Button size="xs" variant="outline" className="h-7">View</Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}