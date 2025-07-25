
"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowDown, ArrowUp, Banknote, Share2, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const TOTAL_DURATION = 24 * 60 * 60; // 24 hours in seconds
const INITIAL_AMOUNT = 100;
const DAILY_INCREASE = 10;

const initialCompanies = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: `Company ${i + 1}`,
  price: Math.random() * 500 + 50,
  change: (Math.random() - 0.5) * 10,
}));


export default function HomePage() {
  const [timeLeft, setTimeLeft] = useState("");
  const [amount, setAmount] = useState(INITIAL_AMOUNT);
  const [companies, setCompanies] = useState(initialCompanies);

  useEffect(() => {
    const countDownDate = new Date(
      new Date().getTime() + TOTAL_DURATION * 1000
    ).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = countDownDate - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft("00:00:00");
        setAmount(INITIAL_AMOUNT + DAILY_INCREASE);
      } else {
        const hours = Math.floor(distance / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft(
          String(hours).padStart(2, "0") +
            ":" +
            String(minutes).padStart(2, "0") +
            ":" +
            String(seconds).padStart(2, "0")
        );
        
        const elapsedSeconds = TOTAL_DURATION - Math.floor(distance / 1000);
        const addedAmount = (elapsedSeconds / TOTAL_DURATION) * DAILY_INCREASE;
        setAmount(INITIAL_AMOUNT + addedAmount);
      }
    }, 1000);
    
    const marketInterval = setInterval(() => {
        setCompanies(prevCompanies => 
            prevCompanies.map(c => {
                const change = (Math.random() - 0.5) * 5; // smaller fluctuation
                const newPrice = Math.max(10, c.price + change);
                return { ...c, price: newPrice, change: newPrice - c.price };
            })
        );
    }, 3000); // Update prices every 3 seconds

    return () => {
        clearInterval(interval);
        clearInterval(marketInterval);
    };
  }, []);

  return (
    <div className="flex flex-col gap-8">
        <div className="flex h-[calc(100vh-20rem)] w-full flex-col items-center justify-center gap-8 rounded-xl border border-dashed">
            {timeLeft && (
                <div className="text-center">
                <span className="font-semibold text-lg">Offer ends in:</span>
                <div className="text-6xl font-bold text-primary p-2 rounded-lg mt-2">
                    {timeLeft}
                </div>
                </div>
            )}
            <div className="text-center">
                <span className="font-semibold text-lg">Current Amount:</span>
                <div className="text-5xl font-bold text-primary p-4 rounded-lg bg-primary/10 mt-2">
                    ৳{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/deposit">
                <Card className="hover:bg-accent hover:border-primary transition-all cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Deposit</CardTitle>
                        <Banknote className="h-6 w-6 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Click here to add funds to your account.</p>
                    </CardContent>
                </Card>
            </Link>
            <Link href="/referral">
                <Card className="hover:bg-accent hover:border-primary transition-all cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Refer a Friend</CardTitle>
                        <Share2 className="h-6 w-6 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Share your referral link and earn rewards.</p>
                    </CardContent>
                </Card>
            </Link>
        </div>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                 <div className="flex items-center gap-2">
                    <TrendingUp className="h-6 w-6" />
                    <CardTitle>Company Shares</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Company</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">Change</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {companies.map(company => (
                             <TableRow key={company.id}>
                                <TableCell className="font-medium">{company.name}</TableCell>
                                <TableCell className="text-right font-mono">৳{company.price.toFixed(2)}</TableCell>
                                <TableCell className={`text-right font-mono flex items-center justify-end gap-1 ${company.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                   {company.change >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                                   {Math.abs(company.change).toFixed(2)}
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
