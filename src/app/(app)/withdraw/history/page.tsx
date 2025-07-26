
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

// Mock data for withdraw history
const withdrawHistory = [
  { id: 1, amount: 200, method: "bKash", date: "2024-07-30", status: "Approved" },
  { id: 2, amount: 500, method: "Nagad", date: "2024-07-29", status: "Pending" },
  { id: 3, amount: 100, method: "bKash", date: "2024-07-28", status: "Failed" },
  { id: 4, amount: 1000, method: "bKash", date: "2024-07-27", status: "Approved" },
];

const statusVariant: { [key: string]: "default" | "secondary" | "destructive" } = {
  Approved: "default",
  Pending: "secondary",
  Failed: "destructive",
};

const statusColor: { [key: string]: string } = {
    Approved: "bg-green-500",
    Pending: "bg-orange-500",
    Failed: "bg-red-500",
}


export default function WithdrawHistoryPage() {
    const router = useRouter();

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
              {withdrawHistory.map((withdraw) => (
                <TableRow key={withdraw.id}>
                  <TableCell className="font-medium">৳{withdraw.amount.toFixed(2)}</TableCell>
                  <TableCell>{withdraw.method}</TableCell>
                  <TableCell>{withdraw.date}</TableCell>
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
        </CardContent>
      </Card>
    </div>
  );
}
