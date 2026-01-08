import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, Mail, QrCode, Download, Share2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import QRCode from "qrcode";

interface InviteMembersProps {
  clubName: string;
  clubId: string;
}

export function InviteMembers({ clubName, clubId }: InviteMembersProps) {
  const { toast } = useToast();
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  
  const inviteLink = `${window.location.origin}/join-club/${clubId}`;
  
  const generateQRCode = async () => {
    try {
      const qrUrl = await QRCode.toDataURL(inviteLink, {
        width: 256,
        margin: 2,
        color: {
          dark: '#ffffff',
          light: '#0a0a0a'
        }
      });
      setQrCodeUrl(qrUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      toast({
        title: "Link Copied!",
        description: "Invite link has been copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Please copy the link manually",
        variant: "destructive"
      });
    }
  };

  const openGmailCompose = () => {
    const subject = encodeURIComponent(`Join ${clubName} - Campus Club Invitation`);
    const body = encodeURIComponent(`Hi there!

You're invited to join ${clubName} on CampusSync!

${clubName} is an amazing community where you can connect with like-minded students, participate in exciting events, and grow your skills.

Click the link below to join us:
${inviteLink}

Looking forward to having you as part of our community!

Best regards,
${clubName} Team`);
    
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank');
  };

  const downloadQRCode = () => {
    if (!qrCodeUrl) return;
    
    const link = document.createElement('a');
    link.download = `${clubName}-invite-qr.png`;
    link.href = qrCodeUrl;
    link.click();
    
    toast({
      title: "QR Code Downloaded",
      description: "QR code has been saved to your downloads",
    });
  };

  return (
    <Card className="glass-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Invite New Members
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Invite Link */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Club Invite Link</h4>
            <Badge variant="outline" className="text-xs">
              Secure Link
            </Badge>
          </div>
          
          <div className="flex gap-2">
            <Input
              value={inviteLink}
              readOnly
              className="font-mono text-sm"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={copyInviteLink}
              className="gap-1 shrink-0"
            >
              <Copy className="w-4 h-4" />
              Copy
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            onClick={openGmailCompose}
            className="gap-2 bg-red-600 hover:bg-red-700"
          >
            <Mail className="w-4 h-4" />
            Invite via Gmail
          </Button>
          
          <Button
            variant="outline"
            onClick={generateQRCode}
            className="gap-2"
          >
            <QrCode className="w-4 h-4" />
            Generate QR Code
          </Button>
        </div>

        {/* QR Code Display */}
        {qrCodeUrl && (
          <div className="space-y-3 pt-4 border-t border-border/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">QR Code</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadQRCode}
                className="gap-1"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
            
            <div className="flex justify-center">
              <div className="p-4 bg-white rounded-lg">
                <img
                  src={qrCodeUrl}
                  alt="Club invite QR code"
                  className="w-48 h-48"
                />
              </div>
            </div>
            
            <p className="text-center text-sm text-muted-foreground">
              Scan this QR code to join {clubName}
            </p>
          </div>
        )}

        {/* Instructions */}
        <div className="p-4 bg-accent/30 rounded-lg border border-border/50">
          <h5 className="font-medium mb-2 flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            How to use
          </h5>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Share the invite link directly with potential members</li>
            <li>• Use Gmail integration to send personalized invitations</li>
            <li>• Print or share the QR code for offline promotion</li>
            <li>• Track new member registrations in the Members tab</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}