
"use client";

import React from "react";
import { useAuth, Investment } from "@/context/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Briefcase, Trash2 } from "lucide-react";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function InvestmentsPage() {
  const { investments, totalInvested, sellInvestment } = useAuth();

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Your Investments</h1>
      
       <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ৳{totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              Across {investments.length} active asset(s)
            </p>
          </CardContent>
        </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Investments</CardTitle>
          <CardDescription>
            Here is a list of all your current investments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {investments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Amount Invested</TableHead>
                  <TableHead>Purchase Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {investments.map((investment) => (
                  <TableRow key={investment.assetId}>
                    <TableCell className="font-medium">{investment.assetName}</TableCell>
                    <TableCell>৳{investment.amount.toFixed(2)}</TableCell>
                    <TableCell>{new Date(investment.purchaseDate).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                       <AlertDialog>
                          <AlertDialogTrigger asChild>
                             <Button variant="destructive" size="icon">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure you want to sell?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will sell your investment of ৳{investment.amount.toFixed(2)} in {investment.assetName}. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => sellInvestment(investment.assetId)}>
                                Yes, Sell
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
                <p>You have no active investments.</p>
                 <Link href="/shares" passHref>
                    <Button className="mt-4">Start Investing</Button>
                </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
