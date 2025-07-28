
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/context/auth-context";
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


export default function WithdrawHistoryPage() {
    const router = useRouter();
    const { withdrawalRequests, formatCurrency } = useAuth();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft />
        </Button>
        <h1 className="text-3xl font-bold">Withdraw History</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Withdrawals</CardTitle>
          <CardDescription>
            A list of your recent withdrawal requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {withdrawalRequests.length > 0 ? (
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {withdrawalRequests.map((withdraw) => (
                        <TableRow key={withdraw.id}>
                        <TableCell className="font-medium">{formatCurrency(withdraw.amount)}</TableCell>
                        <TableCell>{withdraw.method}</TableCell>
                        <TableCell>{new Date(withdraw.date).toLocaleString()}</TableCell>
                        <TableCell>
                            <Badge variant={statusVariant[withdraw.status]} className="capitalize">
                                <div className={`w-2 h-2 rounded-full mr-2 ${statusColor[withdraw.status]}`}></div>
                                {withdraw.status}
                            </Badge>
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            ) : (
                <div className="text-center py-20 text-muted-foreground">
                    <p>You have not made any withdrawal requests yet.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
