import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Users,
  MoreVertical,
  Plus,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
// Note: We explicitly import FC for the function component type.
import { useForm, SubmitHandler } from "react-hook-form"; 
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import React from 'react'; // Import React for FC typing

// 1. Define schema
const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  // date: using string for uncontrolled datetime-local input, though a Date object is better for form state.
  date: z.string().min(1, "Date is required"), 
  location: z.string().min(1, "Location is required"),
  category: z.enum(["Technical", "Cultural", "Sports", "Workshop"]),
  // z.coerce.number is correct for converting string input from <Input type="number"> to a number.
  capacity: z.coerce.number().min(1, "Capacity must be at least 1"),
});

// 2. Infer type from schema
type EventFormValues = z.infer<typeof eventSchema>;

// Explicitly type the function component
const ClubAdminDashboard: React.FC = () => {
  const { currentUser, events, clubs } = useStore();
  const { toast } = useToast();

  // In a real app, we'd filter by the club the user administers
  // Mock data usage is fine for this context
  const myClub = clubs[0]; 
  const myEvents = events.filter((e) => e.clubId === myClub.id);

  // 3. Use the inferred type in useForm
  const form = useForm({
    // 'resolver' is correctly used here.
    resolver: zodResolver(eventSchema), 
    defaultValues: {
      title: "",
      description: "",
      date: "",
      location: "",
      // Ensure default category matches one of the enum values
      category: "Technical", 
      capacity: 50,
    },
  });

  // 4. Use SubmitHandler type for onSubmit
  // 'onSubmit' is correctly typed and implemented here.
  const onSubmit: SubmitHandler<EventFormValues> = (values) => {
    toast({
      title: "Event Created",
      description: "Your event has been submitted for approval.",
    });
    // Add event creation logic here...
    console.log("Form submitted with:", values);
    form.reset(); // Optionally reset the form after submission
  };

  if (!currentUser || currentUser.role !== "club_admin") {
    // Return a fragment or null/empty state instead of just null to satisfy React's return type for a component.
    return <></>; 
  }

  // The 'control' prop is passed implicitly via the FormProvider/Form component from shadcn/ui and react-hook-form's context.
  // The 'form' object contains the 'control' instance.
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Club Management</h2>
          <p className="text-muted-foreground">
            Manage {myClub.name} events and members.
          </p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="h-4 w-4" /> Create Event
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
              <DialogDescription>
                Fill in the details for your upcoming event. It will need admin
                approval.
              </DialogDescription>
            </DialogHeader>

            {/* The Form component wraps the useForm context */}
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4 py-4"
              >
                <FormField
                  // 'control' is passed implicitly to FormField via Form context
                  // control={form.control} 
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Event Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Annual Hackathon" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    // control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date & Time</FormLabel>
                        <FormControl>
                          <Input 
                            type="datetime-local" 
                            {...field} 
                            // Ensure value is correctly set for controlled component, 
                            // even if it's an empty string initially
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    // control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Technical">Technical</SelectItem>
                            <SelectItem value="Cultural">Cultural</SelectItem>
                            <SelectItem value="Sports">Sports</SelectItem>
                            <SelectItem value="Workshop">Workshop</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    // control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Main Auditorium"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    // control={form.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Capacity</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            // Fix for number input value being undefined
                            value={field.value ?? ''} 
                            onChange={(e) => {
                                // Ensure number is parsed before passing to react-hook-form
                                const value = e.target.value === '' ? '' : Number(e.target.value);
                                field.onChange(value);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  // control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe your event..."
                          className="resize-none h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit">Create Event</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myClub.members}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Events Hosted
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myEvents.length}</div>
            <p className="text-xs text-muted-foreground">2 pending approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg. Attendance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">85%</div>
            <p className="text-xs text-muted-foreground">+5% vs average</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Events Management</CardTitle>
          <CardDescription>Manage your club's event listings.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {myEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/5 transition-colors"
              >
                <div className="flex gap-4 items-center">
                  <div className="h-12 w-12 bg-muted rounded-lg overflow-hidden">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{event.title}</h4>
                      <Badge
                        variant={
                          event.status === "upcoming" ? "default" : "secondary"
                        }
                        className="text-[10px] h-5"
                      >
                        {event.status}
                      </Badge>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground gap-3 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />{" "}
                        {format(new Date(event.date), "MMM d")}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> {event.registered}/
                        {event.capacity}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ClubAdminDashboard;