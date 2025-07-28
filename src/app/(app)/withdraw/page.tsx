
"use client";

import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { History, PowerOff, Ban } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";


export default function WithdrawPage() {
  const { balance, accountMode, addWithdrawalRequest, formatCurrency } = useAuth();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [isPending, setIsPending] = useState(false);
  const { toast } = useToast();

  const handleWithdraw = () => {
    const withdrawAmount = parseFloat(amount);

    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      toast({ variant: "destructive", title: "Invalid Amount", description: "Please enter a valid positive number." });
      return;
    }
    if (withdrawAmount > balance) {
      toast({ variant: "destructive", title: "Insufficient Balance", description: `You cannot withdraw more than your current balance of ${formatCurrency(balance)}.` });
      return;
    }
    if (!method) {
      toast({ variant: "destructive", title: "No Method Selected", description: "Please select a withdrawal method." });
      return;
    }
     if (!accountNumber) {
      toast({ variant: "destructive", title: "Account Number Required", description: "Please enter your account number." });
      return;
    }

    addWithdrawalRequest({
      amount: withdrawAmount,
      method,
      accountNumber,
    });

    setIsPending(true);

    toast({
      title: "Withdrawal Request Submitted",
      description: `Your request to withdraw ${formatCurrency(withdrawAmount)} is pending approval.`,
    });
  };
  
  const handleNewWithdrawal = () => {
    setAmount("");
    setMethod("");
    setAccountNumber("");
    setIsPending(false);
  }

  if (accountMode === 'demo') {
    return (
        <div className="flex flex-col gap-8 items-center text-center">
             <Alert variant="destructive" className="w-full max-w-md">
                <Ban className="h-4 w-4" />
                <AlertTitle>Feature Unavailable in Demo Mode</AlertTitle>
                <AlertDescription>
                   Withdrawals can only be made from your Real Account. Please switch to your Real Account to proceed.
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  if (isPending) {
    return (
        <div className="flex flex-col gap-8 items-center text-center">
            <h1 className="text-3xl font-bold">Withdrawal Pending</h1>
             <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Awaiting Approval!</AlertTitle>
                <AlertDescription>
                    Your withdrawal request has been submitted and is currently awaiting admin approval. This may take up to 24 hours.
                </AlertDescription>
            </Alert>
            <Card className="w-full max-w-md">
                <CardHeader>
                     <CardTitle>Request Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Amount</p>
                        <p className="font-bold text-lg text-destructive">- {formatCurrency(parseFloat(amount))}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Withdrawal Method</p>
                        <p className="font-semibold">{method}</p>
                    </div>
                     <div>
                        <p className="text-sm text-muted-foreground">Account Number</p>
                        <p className="font-mono text-sm">{accountNumber}</p>
                    </div>
                    <div className="pt-4">
                         <p className="text-lg font-semibold animate-pulse text-orange-500">Status: Pending</p>
                    </div>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                    <Button className="w-full" onClick={handleNewWithdrawal}>Make Another Withdrawal</Button>
                </CardFooter>
            </Card>
         </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Withdraw Funds</h1>
         <Link href="/withdraw/history" passHref>
          <Button variant="outline">
            <History className="mr-2 h-4 w-4" />
            View Withdraw History
          </Button>
        </Link>
      </div>

       <Card className="w-full max-w-md">
            <CardHeader>
                <CardDescription>Current Balance ({accountMode} account)</CardDescription>
                <CardTitle className="text-4xl text-primary">{formatCurrency(balance)}</CardTitle>
            </CardHeader>
        </Card>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Withdrawal Details</CardTitle>
          <CardDescription>
            Enter the details for your withdrawal request.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="method">Payment Method</Label>
            <Select onValueChange={setMethod} value={method}>
              <SelectTrigger id="method">
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bKash">bKash</SelectItem>
                <SelectItem value="Nagad">Nagad</SelectItem>
                <SelectItem value="Rocket" disabled>Rocket</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="accountNumber">Your {method || "Account"} Number</Label>
            <Input
              id="accountNumber"
              type="text"
              placeholder="e.g., 01712345678"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
            />
          </div>
           <div className="grid gap-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount to withdraw"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleWithdraw} disabled={!amount || !method || !accountNumber}>
            Request Withdrawal
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
