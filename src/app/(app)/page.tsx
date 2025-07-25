
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowDown, ArrowUp, TrendingUp } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { useRouter } from "next/navigation";


const TOTAL_DURATION = 24 * 60 * 60; // 24 hours in seconds
const DAILY_INCREASE_PERCENTAGE = 0.10; // 10% daily increase

const initialCompanies = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: `Company ${i + 1}`,
  price: Math.random() * 7 + 3, // Initial price between 3 and 10
  change: (Math.random() - 0.5) * 0.5,
  earning: Math.random() * 1, // Individual earning potential
}));

export default function HomePage() {
  const [timeLeft, setTimeLeft] = useState("24:00:00");
  const [potentialEarning, setPotentialEarning] = useState(0);
  const { balance } = useAuth();
  
  const [companies, setCompanies] = useState(initialCompanies);
  const router = useRouter();

  const countdownState = useRef({
    endTime: 0,
    intervalId: null as NodeJS.Timeout | null,
    marketIntervalId: null as NodeJS.Timeout | null,
  });

  useEffect(() => {
    let storedEndTime = 0;
    if (typeof window !== 'undefined') {
        storedEndTime = parseInt(localStorage.getItem('countdownEndTime') || '0');
    }
    
    const now = new Date().getTime();
    
    if (storedEndTime > now) {
      countdownState.current.endTime = storedEndTime;
    } else {
      const newEndTime = now + TOTAL_DURATION * 1000;
      countdownState.current.endTime = newEndTime;
      if (typeof window !== 'undefined') {
          localStorage.setItem('countdownEndTime', newEndTime.toString());
      }
    }
    
    const updateTimers = () => {
      const currentTime = new Date().getTime();
      const distance = countdownState.current.endTime - currentTime;

      if (distance < 0) {
        if (countdownState.current.intervalId) clearInterval(countdownState.current.intervalId);
        
        const newEndTime = new Date().getTime() + TOTAL_DURATION * 1000;
        countdownState.current.endTime = newEndTime;
         if (typeof window !== 'undefined') {
            localStorage.setItem('countdownEndTime', newEndTime.toString());
         }
        
        setTimeLeft("24:00:00");
        setPotentialEarning(0);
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
        const elapsedRatio = elapsedSeconds / TOTAL_DURATION;

        const totalDailyEarning = balance * DAILY_INCREASE_PERCENTAGE;
        const totalPotentialEarning = elapsedRatio * totalDailyEarning;
        setPotentialEarning(totalPotentialEarning);
      }
    };
    
    updateTimers(); 
    countdownState.current.intervalId = setInterval(updateTimers, 1000);
    
    countdownState.current.marketIntervalId = setInterval(() => {
        setCompanies(prevCompanies => 
            prevCompanies.map(c => {
                // Fluctuation logic: small random change
                const fluctuation = (Math.random() - 0.5) * 0.25; // smaller, more frequent changes
                let newPrice = c.price + fluctuation;

                // Clamp the price between a realistic min (e.g., 2) and max (10)
                if (newPrice > 10) {
                    newPrice = 10 - (Math.random() * 0.1); // if it hits max, bring it down slightly
                } else if (newPrice < 2) {
                    newPrice = 2 + (Math.random() * 0.1); // if it hits min, bring it up slightly
                }

                const change = newPrice - c.price;
                return { ...c, price: newPrice, change: change };
            })
        );
    }, 3000); 

    return () => {
        if (countdownState.current.intervalId) clearInterval(countdownState.current.intervalId);
        if (countdownState.current.marketIntervalId) clearInterval(countdownState.current.marketIntervalId);
    };
  }, [balance]); 

  return (
    <div className="flex flex-col gap-8">
        <div className="flex h-[calc(100vh-20rem)] w-full flex-col items-center justify-center gap-8 rounded-xl border border-dashed">
            <div className="text-center">
                <span className="font-semibold text-lg">Current Balance:</span>
                <div className="text-5xl font-bold text-primary p-4 rounded-lg bg-primary/10 mt-2">
                    ৳{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
            </div>
            <Link href="/earnings" className="text-center cursor-pointer">
                <span className="font-semibold text-lg">Today's Earning (Ends in {timeLeft}):</span>
                <div className="text-4xl font-bold text-green-600 p-2 rounded-lg mt-2">
                    + ৳{potentialEarning.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
            </Link>
        </div>

        <Card id="company-shares">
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
                             <TableRow key={company.id} onClick={() => router.push(`/shares/${company.id}`)} className="cursor-pointer">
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
