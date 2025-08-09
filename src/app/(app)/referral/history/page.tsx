
"use client";

import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, MousePointerClick, Award } from "lucide-react";

const REWARD_PER_CLICK = 1;
const REWARD_PER_SIGNUP = 5;

export default function ReferralHistoryPage() {
  const { userData, formatCurrency } = useAuth();
  
  const clicks = userData?.referralStats?.clicks || 0;
  const signups = userData?.referralStats?.signups || 0;

  const earningsFromClicks = clicks * REWARD_PER_CLICK;
  const earningsFromSignups = signups * REWARD_PER_SIGNUP;
  const totalEarnings = earningsFromClicks + earningsFromSignups;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Referral History</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{signups}</div>
                <p className="text-xs text-muted-foreground">
                    users joined from your link
                </p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Link Clicks</CardTitle>
                <MousePointerClick className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{clicks}</div>
                <p className="text-xs text-muted-foreground">
                    total clicks on your referral link
                </p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
                <p className="text-xs text-muted-foreground">
                    {formatCurrency(earningsFromClicks)} from clicks + {formatCurrency(earningsFromSignups)} from signups
                </p>
            </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
            <CardTitle>How Rewards Work</CardTitle>
            <CardDescription>
                You earn rewards when people interact with your referral link.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
            <p>✅ <span className="font-semibold">{formatCurrency(REWARD_PER_CLICK, 'BDT')}</span> for every click on your referral link.</p>
            <p>✅ <span className="font-semibold">{formatCurrency(REWARD_PER_SIGNUP, 'BDT')}</span> for every user who signs up using your link.</p>
            <p className="text-sm text-muted-foreground pt-2">Rewards are added to your main balance automatically. Keep sharing!</p>
        </CardContent>
      </Card>
    </div>
  );
}

    