"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { referralHistory, userReferral } from "@/lib/data";
import { Copy, Users, DollarSign } from "lucide-react";

export default function ReferralsPage() {
  const { toast } = useToast();

  const copyToClipboard = () => {
    navigator.clipboard.writeText(userReferral.link);
    toast({
      title: "Copied to clipboard!",
      description: "Your referral link has been copied.",
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Referral Program</h1>
        <p className="text-muted-foreground">
          Earn money by referring new users to our platform.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
         <Card>
            <CardHeader>
                <CardTitle>Your Referral Link</CardTitle>
                <CardDescription>Share this link to earn commissions.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center space-x-2">
                    <Input value={userReferral.link} readOnly />
                    <Button variant="outline" size="icon" onClick={copyToClipboard}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
            </CardContent>
         </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Referral Income</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">${userReferral.totalIncome.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                Earn ${userReferral.incomePerClick.toFixed(2)} per click
                </p>
            </CardContent>
         </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referral History</CardTitle>
          <CardDescription>
            A log of all your successful referrals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Referred User ID</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className="text-right">Income</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {referralHistory.map((ref) => (
                <TableRow key={ref.id}>
                  <TableCell>{ref.date}</TableCell>
                  <TableCell className="font-medium">{ref.userId}</TableCell>
                  <TableCell>{ref.action}</TableCell>
                  <TableCell className="text-right text-green-500 font-semibold">
                    +${ref.income.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
