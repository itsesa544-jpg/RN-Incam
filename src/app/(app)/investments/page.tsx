
"use client";

import { useAuth, Investment } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, X, Briefcase } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import Link from "next/link";


export default function InvestmentsPage() {
    const { investments, sellInvestment, updateBalance } = useAuth();
    const { toast } = useToast();
    const router = useRouter();

    const handleSell = (investment: Investment, index: number) => {
        // Assume a 10% profit for demo purposes
        const profit = investment.amount * 0.10;
        const sellAmount = investment.amount + profit;

        // Add the amount back to balance
        updateBalance(sellAmount);

        // Remove the investment
        sellInvestment(index);

        toast({
            title: "Investment Sold!",
            description: `You sold your investment in ${investment.companyName} for ৳${sellAmount.toFixed(2)} (including profit).`,
        });
    };

    const totalInvested = useMemo(() => {
        return investments.reduce((acc, investment) => acc + investment.amount, 0);
    }, [investments]);

  return (
    <div className="flex flex-col gap-8">
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft />
            </Button>
            <h1 className="text-3xl font-bold">Your Investments</h1>
        </div>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                 <div className="flex items-center gap-2">
                    <Briefcase className="h-6 w-6" />
                    <CardTitle>All Investments</CardTitle>
                </div>
                 <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total Value</p>
                    <p className="text-2xl font-bold text-primary">৳{totalInvested.toFixed(2)}</p>
                 </div>
            </CardHeader>
            <CardContent>
                 {investments.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Company</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {investments.map((investment, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{investment.companyName}</TableCell>
                                    <TableCell>৳{investment.amount.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleSell(investment, index)}
                                        >
                                            <X className="mr-1 h-4 w-4" />
                                            Sell
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center text-muted-foreground py-8 space-y-4">
                        <p>You have not made any investments yet.</p>
                        <Link href="/#company-shares" passHref>
                            <Button>Explore Companies</Button>
                        </Link>
                    </div>
                )}
            </CardContent>
        </Card>
    </div>
  );
}
