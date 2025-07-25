
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

// Mock data for deposit history
const depositHistory = [
  { id: 1, amount: 500, method: "bKash", date: "2024-07-31", status: "Approved", trxId: "9X8Y7Z6A5B" },
  { id: 2, amount: 1000, method: "Nagad", date: "2024-07-30", status: "Pending", trxId: "7V6U5T4S3R" },
  { id: 3, amount: 200, method: "bKash", date: "2024-07-29", status: "Failed", trxId: "5Q4P3O2N1M" },
  { id: 4, amount: 1500, method: "bKash", date: "2024-07-28", status: "Approved", trxId: "3L2K1J0H9G" },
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


export default function DepositHistoryPage() {
    const router = useRouter();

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
              {depositHistory.map((deposit) => (
                <TableRow key={deposit.id}>
                  <TableCell className="font-medium">৳{deposit.amount.toFixed(2)}</TableCell>
                  <TableCell>{deposit.method}</TableCell>
                  <TableCell>{deposit.date}</TableCell>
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
        </CardContent>
      </Card>
    </div>
  );
}
