
"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Briefcase, DollarSign, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils";


export default function HomePage() {
  const { balance, totalInvested, dailyProfit, investments, accountMode, setAccountMode } = useAuth();
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      
      const diff = endOfDay.getTime() - now.getTime();
      
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => {
        clearInterval(timer);
    }
  }, []);

  return (
    <div className="flex flex-col gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="capitalize">
                           {accountMode} Account
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Switch Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setAccountMode('real')}>
                           Real Account
                           {accountMode === 'real' && <Check className="ml-auto h-4 w-4" />}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setAccountMode('demo')}>
                           Demo Account
                           {accountMode === 'demo' && <Check className="ml-auto h-4 w-4" />}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        ৳{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                </CardContent>
            </Card>
            
            <Link href="/investments" className="lg:col-span-1">
                <Card className="h-full hover:bg-accent cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                         <div className="text-2xl font-bold">
                            ৳{totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <p className="text-xs text-muted-foreground">Across {investments.length} asset(s)</p>
                    </CardContent>
                </Card>
            </Link>

            <Link href="/earnings" className="lg:col-span-1">
                 <Card className="h-full hover:bg-accent cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Today's Earning</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">
                           + ৳{dailyProfit.toFixed(2)}
                        </div>
                        <p className="text-xs text-muted-foreground">Ends in {timeLeft}</p>
                    </CardContent>
                </Card>
            </Link>
        </div>
        
        <Card>
            <CardHeader>
                 <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Start Investing</CardTitle>
                        <CardDescription>
                            Browse assets and grow your portfolio today.
                        </CardDescription>
                    </div>
                    <Link href="/shares" passHref>
                        <Button>
                           View All Assets <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                 </div>
            </CardHeader>
        </Card>

         <Card>
            <CardHeader>
                <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-muted-foreground">
                <p>1. Go to the <Link href="/shares" className="text-primary underline">Shares</Link> page and select an asset you want to invest in.</p>
                <p>2. Enter the amount you wish to invest and confirm.</p>
                <p>3. Your daily earnings will be calculated based on your total invested amount.</p>
                <p>4. You can view all your active investments on the <Link href="/investments" className="text-primary underline">Investments</Link> page and sell them anytime.</p>
            </CardContent>
        </Card>
    </div>
  );
}
