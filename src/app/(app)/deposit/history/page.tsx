
"use client";

import { useAuth } from "@/context/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const statusVariant: { [key: string]: "default" | "secondary" | "destructive" } = {
  approved: "default",
  pending: "secondary",
  rejected: "destructive",
};

const statusColor: { [key: string]: string } = {
    approved: "bg-green-500",
    pending: "bg-orange-500",
    rejected: "bg-red-500",
}


export default function DepositHistoryPage() {
    const router = useRouter();
    const { depositRequests, formatCurrency } = useAuth();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft />
        </Button>
        <h1 className="text-3xl font-bold">Deposit History</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Deposits</CardTitle>
          <CardDescription>
            A list of your recent deposit requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {depositRequests.length > 0 ? (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Trx ID</TableHead>
                    <TableHead>Status</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {depositRequests.map((deposit) => (
                    <TableRow key={deposit.id}>
                    <TableCell className="font-medium">{formatCurrency(deposit.amount)}</TableCell>
                    <TableCell>{deposit.method}</TableCell>
                    <TableCell>{new Date(deposit.date).toLocaleDateString()}</TableCell>
                    <TableCell className="font-mono">{deposit.transactionId}</TableCell>
                    <TableCell>
                        <Badge variant={statusVariant[deposit.status]} className="capitalize">
                            <div className={`w-2 h-2 rounded-full mr-2 ${statusColor[deposit.status]}`}></div>
                            {deposit.status}
                        </Badge>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          ) : (
             <div className="text-center py-20 text-muted-foreground">
                <p>You have not made any deposit requests yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
