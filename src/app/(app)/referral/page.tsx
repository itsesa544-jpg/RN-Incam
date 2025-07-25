
"use client";

import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Copy, Share2 } from "lucide-react";
import { useMemo } from "react";
import Link from "next/link";


export default function ReferralPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const referralLink = useMemo(() => {
    if (!user) return "";
    // In a real app, you would generate a unique referral code.
    const code = btoa(user.identifier).slice(0, 10);
    return `${window.location.origin}/signup?ref=${code}`;
  }, [user]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink).then(() => {
      toast({
        title: "Copied to clipboard!",
        description: "Your referral link has been copied.",
      });
    }, (err) => {
        toast({
            variant: "destructive",
            title: "Failed to copy",
            description: "Could not copy the link to your clipboard.",
        });
    });
  };

  const shareLink = () => {
    if (navigator.share) {
        navigator.share({
            title: 'Join me!',
            text: 'Check out this cool app!',
            url: referralLink,
        })
        .then(() => console.log('Successful share'))
        .catch((error) => console.log('Error sharing', error));
    } else {
        copyToClipboard();
        toast({
            title: "Link Copied",
            description: "Sharing not supported, link copied to clipboard instead.",
        });
    }
  }


  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Refer & Earn</h1>
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Your Referral Link</CardTitle>
          <CardDescription>
            Share this link with your friends. When they sign up, you get rewards!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex w-full items-center space-x-2">
            <Input type="text" value={referralLink} readOnly className="bg-muted border-none"/>
            <Button size="icon" onClick={copyToClipboard}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button size="icon" onClick={shareLink}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
           <Link href="/referral/history" className="text-sm font-medium text-primary hover:underline">
                View Referral History →
            </Link>
        </CardContent>
      </Card>

    </div>
  );
}
