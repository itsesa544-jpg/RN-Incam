
"use client";

import React, { useMemo } from "react";
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Briefcase } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const DAILY_INCREASE_PERCENTAGE = 0.10;

const initialCompanies = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: `Company ${i + 1}`,
  price: Math.random() * 500 + 50,
  change: (Math.random() - 0.5) * 10,
  earning: Math.random() * 1, // Individual earning potential
}));

export default function EarningsPage() {
  const { investments } = useAuth();

  const totalInvested = useMemo(() => {
    return investments.reduce((acc, investment) => acc + investment.amount, 0);
  }, [investments]);

  const totalDailyEarning = totalInvested * DAILY_INCREASE_PERCENTAGE;
  const totalEarningPotential = initialCompanies.reduce((sum, c) => sum + c.earning, 0) || 1;

  const companyEarnings = initialCompanies.map(c => {
    const companyEarningRatio = c.earning / totalEarningPotential;
    return { ...c, currentEarning: totalDailyEarning * companyEarningRatio };
  });

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <CardTitle>Today's Earning Sources</CardTitle>
          </div>
          <CardDescription>
            This page shows a detailed breakdown of your potential earnings from each company based on your total invested amount. The total daily earning is projected at 10% of your investment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead className="text-right">Potential Earning</TableHead>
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
    </div>
  );
}
