import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { QrCode, Key } from "lucide-react";

const joinCodeSchema = z.object({
  joinCode: z.string().min(1, { message: "Please enter a join code" }),
});

interface QRCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (joinCode: string) => void;
  isLoading?: boolean;
  selectedEvent?: any;
}

export function QRCodeDialog({ open, onOpenChange, onSubmit, isLoading = false, selectedEvent }: QRCodeDialogProps) {
  const [method, setMethod] = useState<"qr" | "code">("code");
  
  const form = useForm<z.infer<typeof joinCodeSchema>>({
    resolver: zodResolver(joinCodeSchema),
    defaultValues: {
      joinCode: "",
    },
  });

  function handleSubmit(values: z.infer<typeof joinCodeSchema>) {
    onSubmit(values.joinCode);
    form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Join Event: {selectedEvent?.title}</DialogTitle>
          <DialogDescription>
            Enter the unique QR code: <strong>{selectedEvent?.qrCode}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 my-4">
          <Button
            variant={method === "code" ? "default" : "outline"}
            onClick={() => setMethod("code")}
            className="flex-1 gap-2"
          >
            <Key className="h-4 w-4" />
            Join Code
          </Button>
          <Button
            variant={method === "qr" ? "default" : "outline"}
            onClick={() => setMethod("qr")}
            className="flex-1 gap-2"
          >
            <QrCode className="h-4 w-4" />
            QR Code
          </Button>
        </div>

        {method === "code" ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="joinCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm">Enter Join Code</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., ABC123XYZ"
                        className="bg-white/5 border-white/10 focus:border-primary/50 h-10 text-center text-lg tracking-widest uppercase"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? "Verifying..." : "Join"}
              </Button>
            </form>
          </Form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center w-full h-64 bg-white/5 border-2 border-dashed border-white/10 rounded-lg">
              <div className="text-center space-y-2">
                <QrCode className="h-16 w-16 text-gray-400 mx-auto" />
                <p className="text-sm text-gray-400">
                  Position QR code in frame
                </p>
                <p className="text-xs text-gray-500">
                  Camera access required
                </p>
              </div>
            </div>
            <Button
              type="button"
              className="w-full"
              disabled={true}
            >
              Enable Camera (Coming Soon)
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
