
"use client";

import React from "react";
import { useAuth, Investment } from "@/context/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowUp, DollarSign } from "lucide-react";

export default function EarningsPage() {
  const { investments, dailyProfit, totalInvested } = useAuth();

  const getEarningForInvestment = (investment: Investment) => {
    // This is a simplified calculation. In a real app, this would be more complex.
    // Assuming a fixed 10% daily return for demo purposes.
    const dailyReturnRate = 0.10;
    return investment.amount * dailyReturnRate;
  };

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Daily Earnings Breakdown</h1>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Daily Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold text-green-500">
                + ৳{dailyProfit.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
                Based on your total investment of ৳{totalInvested.toFixed(2)}
            </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Earnings by Asset</CardTitle>
          <CardDescription>
            This is an estimate of your daily earnings from each investment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {investments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Invested Amount</TableHead>
                  <TableHead className="text-right">Estimated Daily Earning</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {investments.map((investment) => (
                  <TableRow key={investment.assetId}>
                    <TableCell className="font-medium">{investment.assetName}</TableCell>
                    <TableCell>৳{investment.amount.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono flex items-center justify-end gap-1 text-green-500">
                        <ArrowUp size={14} />
                        ৳{getEarningForInvestment(investment).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
             <div className="text-center py-10 text-muted-foreground">
                <p>You have no active investments.</p>
                <p className="text-sm">Go to the 'Shares' page to start investing.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
