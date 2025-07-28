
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
import { Copy, ArrowLeft, History, Ban, Terminal } from "lucide-react";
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
  const { accountMode, addDepositRequest } = useAuth();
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
    // Basic validation for transaction ID (e.g., alphanumeric and a certain length)
    const trxIdRegex = /^[a-zA-Z0-9]{8,12}$/;
    if (!transactionId || !trxIdRegex.test(transactionId)) {
         toast({
            variant: "destructive",
            title: "Invalid Transaction ID",
            description: "Please enter a valid transaction ID (e.g., 9X8Y7Z6A5B). It should be 8-12 alphanumeric characters.",
        });
        return;
    }
    
    addDepositRequest({
      amount: parseFloat(amount),
      method,
      transactionId,
    });
    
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
            <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Awaiting Approval!</AlertTitle>
                <AlertDescription>
                    Your request has been submitted and is awaiting admin approval. You can check the status in your Deposit History.
                </AlertDescription>
            </Alert>
            <Card className="w-full max-w-md">
                <CardHeader>
                     <CardTitle>Request Details</CardTitle>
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
                     <Link href="/deposit/history" passHref className="w-full">
                        <Button variant="outline" className="w-full">
                            View History
                        </Button>
                    </Link>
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
