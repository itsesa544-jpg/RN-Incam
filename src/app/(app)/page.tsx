
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Briefcase, DollarSign } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const DAILY_INCREASE_PERCENTAGE = 0.10; // 10% daily increase over 24 hours

export default function HomePage() {
  const [totalLiveEarnings, setTotalLiveEarnings] = useState(0);
  const { balance, investments } = useAuth();
  const router = useRouter();

  const totalInvested = useMemo(() => {
    return investments.reduce((acc, investment) => acc + investment.amount, 0);
  }, [investments]);
  
  useEffect(() => {
    const calculateLiveEarnings = () => {
      const now = new Date().getTime();
      const totalEarnings = investments.reduce((acc, investment) => {
        const purchaseDate = new Date(investment.purchaseDate).getTime();
        const elapsedMilliseconds = now - purchaseDate;
        const elapsedSeconds = elapsedMilliseconds / 1000;
        
        // Calculate what fraction of a day has passed
        const dailyRate = investment.amount * DAILY_INCREASE_PERCENTAGE;
        const perSecondRate = dailyRate / (24 * 60 * 60);
        
        // Earning for this specific investment
        const investmentEarning = elapsedSeconds * perSecondRate;
        
        return acc + investmentEarning;
      }, 0);
      
      setTotalLiveEarnings(totalEarnings);
    };

    const intervalId = setInterval(calculateLiveEarnings, 1000); // Update every second

    return () => clearInterval(intervalId);
  }, [investments]);


  return (
    <div className="flex flex-col gap-8">
        <div className="grid gap-4 md:grid-cols-2">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        ৳{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                </CardContent>
            </Card>
             <Link href="/investments" passHref>
                <Card className="cursor-pointer hover:bg-muted">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                           ৳{totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </CardContent>
                </Card>
            </Link>
        </div>
        
        <Link href="/earnings" passHref>
          <div className="flex h-64 w-full cursor-pointer flex-col items-center justify-center gap-8 rounded-xl border border-dashed hover:bg-muted">
              <div className="text-center">
                  <span className="font-semibold text-lg">Live Total Earnings:</span>
                  <div className="text-4xl font-bold text-green-600 p-2 rounded-lg mt-2">
                      + ৳{totalLiveEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                   <p className="text-sm text-muted-foreground mt-2">Click to see earnings breakdown</p>
              </div>
          </div>
        </Link>

        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <TrendingUp className="h-6 w-6" />
                    <CardTitle>Explore Markets</CardTitle>
                </div>
                <CardDescription>
                    Browse assets and start investing.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex justify-center">
                    <Link href="/shares" passHref>
                        <Button size="lg">
                            View All Assets
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
