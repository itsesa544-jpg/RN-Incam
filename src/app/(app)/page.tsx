
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Briefcase, DollarSign } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { balance } = useAuth();
  const router = useRouter();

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
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Profit</CardTitle>
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-green-500">
                       + ৳0.00
                    </div>
                     <p className="text-xs text-muted-foreground">Will be calculated from trades.</p>
                </CardContent>
            </Card>
        </div>
        
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <TrendingUp className="h-6 w-6" />
                    <CardTitle>Explore Markets</CardTitle>
                </div>
                <CardDescription>
                    Browse assets and start trading.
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

         <Card>
            <CardHeader>
                <CardTitle>How to Play</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground">
                <p>1. Go to the <Link href="/shares" className="text-primary underline">Shares</Link> page and select an asset.</p>
                <p>2. Predict if the price will go <span className="text-green-500 font-semibold">UP</span> or <span className="text-red-500 font-semibold">DOWN</span>.</p>
                <p>3. Set your trade amount and duration (e.g., 1 minute).</p>
                <p>4. If your prediction is correct after the time is up, you win a profit!</p>
            </CardContent>
        </Card>
    </div>
  );
}

    