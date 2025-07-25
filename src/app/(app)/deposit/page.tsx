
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

export default function DepositPage() {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("");
  const { updateBalance } = useAuth();
  const { toast } = useToast();

  const handleDeposit = () => {
    const depositAmount = parseFloat(amount);
    if (!isNaN(depositAmount) && depositAmount > 0) {
      updateBalance(depositAmount);
      toast({
        title: "Deposit Successful",
        description: `Successfully deposited ৳${depositAmount.toFixed(2)} via ${method}.`,
      });
      setAmount("");
      setMethod("");
    } else {
        toast({
            variant: "destructive",
            title: "Invalid Amount",
            description: "Please enter a valid positive number for the amount.",
        });
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Deposit Funds</h1>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Make a Deposit</CardTitle>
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
                <SelectItem value="Rocket">Rocket</SelectItem>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleDeposit} disabled={!amount || !method}>
            Proceed to Deposit
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
