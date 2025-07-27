
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth, Investment } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Briefcase, DollarSign } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter } from "next/navigation";

const DAILY_INCREASE_PERCENTAGE = 0.10; // 10% daily increase over 24 hours

interface EarningDetails extends Investment {
    liveEarning: number;
}

export default function EarningsPage() {
  const { investments } = useAuth();
  const router = useRouter();
  const [earningsDetails, setEarningsDetails] = useState<EarningDetails[]>([]);

  const calculateLiveEarnings = useCallback(() => {
    const now = new Date().getTime();
    const updatedEarningsDetails = investments.map((investment) => {
      const purchaseDate = new Date(investment.purchaseDate).getTime();
      const elapsedMilliseconds = now - purchaseDate;
      const elapsedSeconds = elapsedMilliseconds / 1000;

      const dailyRate = investment.amount * DAILY_INCREASE_PERCENTAGE;
      const perSecondRate = dailyRate / (24 * 60 * 60);

      const investmentEarning = elapsedSeconds * perSecondRate;

      return {
        ...investment,
        liveEarning: investmentEarning,
      };
    });
    setEarningsDetails(updatedEarningsDetails);
  }, [investments]);

  useEffect(() => {
    calculateLiveEarnings(); // Initial calculation
    const intervalId = setInterval(calculateLiveEarnings, 1000); // Update every second

    return () => clearInterval(intervalId);
  }, [calculateLiveEarnings]);
  
  const totalLiveEarnings = useMemo(() => {
    return earningsDetails.reduce((acc, item) => acc + item.liveEarning, 0);
  }, [earningsDetails]);


  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft />
        </Button>
        <h1 className="text-3xl font-bold">Earnings Breakdown</h1>
      </div>

       <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
                <DollarSign className="h-6 w-6" />
                <CardTitle>Total Live Earnings</CardTitle>
            </div>
            <div className="text-2xl font-bold text-green-500">
                +৳{totalLiveEarnings.toFixed(2)}
            </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <CardTitle>Earnings from each Investment</CardTitle>
          </div>
          <CardDescription>
            This page shows a detailed breakdown of your live earnings from each asset you have invested in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>Invested Amount</TableHead>
                <TableHead className="text-right">Live Earning</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {earningsDetails.length > 0 ? (
                earningsDetails.map((item, index) => (
                    <TableRow key={index}>
                    <TableCell className="font-medium">{item.assetName}</TableCell>
                    <TableCell>৳{item.amount.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono text-green-500">
                        +৳{item.liveEarning.toFixed(2)}
                    </TableCell>
                    </TableRow>
                ))
              ) : (
                 <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                        You have no active investments to show earnings from.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
