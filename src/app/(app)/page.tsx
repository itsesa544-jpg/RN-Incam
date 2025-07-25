
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowDown, ArrowUp, TrendingUp } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Briefcase } from "lucide-react";


const TOTAL_DURATION = 24 * 60 * 60; // 24 hours in seconds
const DAILY_INCREASE_PERCENTAGE = 0.10; // 10% daily increase

const initialCompanies = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: `Company ${i + 1}`,
  price: Math.random() * 500 + 50,
  change: (Math.random() - 0.5) * 10,
  earning: Math.random() * 1, // Individual earning potential
}));

export default function HomePage() {
  const [timeLeft, setTimeLeft] = useState("24:00:00");
  const [potentialEarning, setPotentialEarning] = useState(0);
  const [companyEarnings, setCompanyEarnings] = useState(initialCompanies.map(c => ({...c, currentEarning: 0})));
  const { balance } = useAuth();
  
  const [companies, setCompanies] = useState(initialCompanies);
  const router = useRouter();

  const countdownState = useRef({
    endTime: 0,
    intervalId: null as NodeJS.Timeout | null,
    marketIntervalId: null as NodeJS.Timeout | null,
  });

  useEffect(() => {
    const now = new Date().getTime();
    
    // Check if end time is already set
    const storedEndTime = localStorage.getItem('countdownEndTime');
    if (storedEndTime && parseInt(storedEndTime) > now) {
      countdownState.current.endTime = parseInt(storedEndTime);
    } else {
      const newEndTime = now + TOTAL_DURATION * 1000;
      countdownState.current.endTime = newEndTime;
      localStorage.setItem('countdownEndTime', newEndTime.toString());
    }
    
    const updateTimers = () => {
      const currentTime = new Date().getTime();
      const distance = countdownState.current.endTime - currentTime;

      if (distance < 0) {
        if (countdownState.current.intervalId) clearInterval(countdownState.current.intervalId);
        // Reset for the next 24-hour cycle
        const newEndTime = new Date().getTime() + TOTAL_DURATION * 1000;
        countdownState.current.endTime = newEndTime;
        localStorage.setItem('countdownEndTime', newEndTime.toString());
        
        // For demonstration, we just reset the timer and earnings display
        setTimeLeft("24:00:00");
        setPotentialEarning(0);
        setCompanyEarnings(initialCompanies.map(c => ({...c, currentEarning: 0})));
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
        
        const totalEarningPotential = companyEarnings.reduce((sum, c) => sum + c.earning, 0);
        setCompanyEarnings(prev => prev.map(c => {
            const companyEarningRatio = c.earning / totalEarningPotential;
            return {...c, currentEarning: totalPotentialEarning * companyEarningRatio };
        }));
      }
    };
    
    updateTimers(); // Initial call
    countdownState.current.intervalId = setInterval(updateTimers, 1000);
    
    countdownState.current.marketIntervalId = setInterval(() => {
        setCompanies(prevCompanies => 
            prevCompanies.map(c => {
                const change = (Math.random() - 0.5) * 5; // smaller fluctuation
                const newPrice = Math.max(10, c.price + change);
                return { ...c, price: newPrice, change: newPrice - c.price };
            })
        );
    }, 3000); // Update prices every 3 seconds

    return () => {
        if (countdownState.current.intervalId) clearInterval(countdownState.current.intervalId);
        if (countdownState.current.marketIntervalId) clearInterval(countdownState.current.marketIntervalId);
    };
  }, [balance]); // Rerun when balance changes

  return (
    <div className="flex flex-col gap-8">
        <div className="flex h-[calc(100vh-20rem)] w-full flex-col items-center justify-center gap-8 rounded-xl border border-dashed">
            <div className="text-center">
                <span className="font-semibold text-lg">Current Balance:</span>
                <div className="text-5xl font-bold text-primary p-4 rounded-lg bg-primary/10 mt-2">
                    ৳{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <div className="text-center cursor-pointer">
                    <span className="font-semibold text-lg">Today's Earning (Ends in {timeLeft}):</span>
                    <div className="text-4xl font-bold text-green-600 p-2 rounded-lg mt-2">
                        + ৳{potentialEarning.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <Card className="border-none shadow-none">
                  <CardHeader>
                      <div className="flex items-center gap-2">
                          <Briefcase className="h-5 w-5 text-primary"/>
                          <CardTitle>Earning Sources</CardTitle>
                      </div>
                      <CardDescription>Earnings from each company today.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Company</TableHead>
                          <TableHead className="text-right">Earning</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {companyEarnings.map((company) => (
                          <TableRow key={company.id}>
                            <TableCell className="font-medium">{company.name}</TableCell>
                            <TableCell className="text-right font-mono text-green-500">
                              +৳{company.currentEarning.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </PopoverContent>
            </Popover>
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
