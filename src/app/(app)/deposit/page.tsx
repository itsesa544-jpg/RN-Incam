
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
import { Copy, ArrowLeft, History, Ban } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


type DepositStep = "form" | "instructions" | "pending";

const agentNumberBkash = "01753567152";
const agentNumberNagad = "01792157184";

export default function DepositPage() {
  const [step, setStep] = useState<DepositStep>("form");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const { updateBalance, accountMode } = useAuth();
  const { toast } = useToast();

  const handleProceed = () => {
    const depositAmount = parseFloat(amount);
    if (isNaN(depositAmount) || depositAmount <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid Amount",
        description: "Please enter a valid positive number for the amount.",
      });
      return;
    }
    if (!method) {
        toast({
            variant: "destructive",
            title: "No Method Selected",
            description: "Please select a payment method.",
        });
        return;
    }
    setStep("instructions");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied to clipboard!",
        description: `${text} has been copied.`,
      });
    });
  };

  const handleConfirmDeposit = () => {
    if (!transactionId) {
         toast({
            variant: "destructive",
            title: "Transaction ID Required",
            description: "Please enter the transaction ID from your payment.",
        });
        return;
    }
    // In a real app, you would send this to a backend for verification.
    // Here, we'll just move to the pending state.
    setStep("pending");
     toast({
        title: "Deposit Request Submitted",
        description: "Your deposit is pending approval. This may take some time.",
    });
  };

  const handleReset = () => {
    setAmount("");
    setMethod("");
    setTransactionId("");
    setStep("form");
  };
  
  // This is a mock function to simulate admin approval.
  // In a real app, this would be triggered by a push notification or polling.
  const simulateAdminApproval = () => {
    const depositAmount = parseFloat(amount);
    updateBalance(depositAmount);
    toast({
        title: "Deposit Successful!",
        description: `Your deposit of ৳${amount} has been approved and added to your balance.`,
    });
    handleReset();
  }

  const agentNumber = method === 'bKash' ? agentNumberBkash : agentNumberNagad;
  
  if (accountMode === 'demo') {
    return (
        <div className="flex flex-col gap-8 items-center text-center">
             <Alert variant="destructive" className="w-full max-w-md">
                <Ban className="h-4 w-4" />
                <AlertTitle>Feature Unavailable in Demo Mode</AlertTitle>
                <AlertDescription>
                   Deposits can only be made into your Real Account. Please switch to your Real Account to proceed.
                </AlertDescription>
            </Alert>
        </div>
    )
  }

  if (step === "instructions") {
    return (
      <div className="flex flex-col gap-8">
        <Button variant="ghost" onClick={() => setStep('form')} className="self-start">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <h1 className="text-3xl font-bold">Complete Your Deposit</h1>
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Step 2: Make Payment</CardTitle>
            <CardDescription>
              Send exactly <span className="font-bold text-primary">৳{amount}</span> to the {method} number below.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>Send to this {method} Number:</Label>
              <div className="flex items-center space-x-2">
                <Input type="text" value={agentNumber} readOnly className="font-mono bg-muted" />
                <Button variant="outline" size="icon" onClick={() => copyToClipboard(agentNumber)}>
                    <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="transactionId">Enter Transaction ID</Label>
               <Input
                id="transactionId"
                type="text"
                placeholder="e.g., 9X8Y7Z6A5B"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
              />
            </div>
             <p className="text-xs text-muted-foreground">
                After sending the money, copy the Transaction ID from your {method} confirmation message and paste it here.
            </p>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleConfirmDeposit} disabled={!transactionId}>
                Confirm Deposit
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (step === "pending") {
      return (
         <div className="flex flex-col gap-8 items-center text-center">
            <h1 className="text-3xl font-bold">Deposit Pending</h1>
            <Card className="w-full max-w-md">
                <CardHeader>
                     <CardTitle>Awaiting Approval</CardTitle>
                     <CardDescription>
                        We have received your deposit request. It is now being reviewed.
                     </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Amount</p>
                        <p className="font-bold text-lg text-primary">৳{amount}</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Payment Method</p>
                        <p className="font-semibold">{method}</p>
                    </div>
                     <div>
                        <p className="text-sm text-muted-foreground">Transaction ID</p>
                        <p className="font-mono text-sm">{transactionId}</p>
                    </div>
                    <div className="pt-4">
                         <p className="text-lg font-semibold animate-pulse text-orange-500">Status: Pending</p>
                    </div>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                    <Button className="w-full" onClick={handleReset}>Make Another Deposit</Button>
                    <Button className="w-full" variant="secondary" onClick={simulateAdminApproval}>
                        (For Demo) Simulate Admin Approval
                    </Button>
                </CardFooter>
            </Card>
         </div>
      )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Deposit Funds</h1>
        <Link href="/deposit/history" passHref>
          <Button variant="outline">
            <History className="mr-2 h-4 w-4" />
            View Deposit History
          </Button>
        </Link>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Step 1: Enter Amount</CardTitle>
          <CardDescription>
            Choose your payment method and enter the amount to deposit.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="amount">Amount (৳)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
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
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleProceed} disabled={!amount || !method}>
            Proceed to Deposit
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
