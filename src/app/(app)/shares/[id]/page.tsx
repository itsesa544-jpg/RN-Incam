
"use client";

import React, { useState, useEffect } from "react";
import { useAuth, Asset } from "@/context/auth-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Landmark, ArrowDown, ArrowUp } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ShareDetailPage({ params }: { params: { id: string } }) {
  const { id: assetId } = React.use(params);
  const { balance, getAssetById, addInvestment, formatCurrency, currency } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [asset, setAsset] = useState<Asset | null>(null);
  const [investmentAmount, setInvestmentAmount] = useState("");

  useEffect(() => {
    const foundAsset = getAssetById(assetId);
    if (foundAsset) {
      setAsset(foundAsset);
    }
  }, [assetId, getAssetById]);

   useEffect(() => {
      if (!asset) return;

      const interval = setInterval(() => {
          const latestAssetData = getAssetById(asset.id);
          if (latestAssetData) {
              setAsset(latestAssetData);
          }
      }, 2000);

      return () => clearInterval(interval);
  }, [asset, getAssetById]);
  

  const handleInvestment = () => {
    const amount = parseFloat(investmentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ variant: "destructive", title: "Invalid Amount", description: "Please enter a valid amount to invest." });
      return;
    }
    const rawAmount = currency.code === 'USD' ? amount * 117 : amount; // Convert to BDT if needed for checks

    if (rawAmount > balance) {
      toast({ variant: "destructive", title: "Insufficient Balance", description: `You cannot invest more than your current balance.` });
      return;
    }
    if (rawAmount < 100 || rawAmount > 10000) {
        toast({ variant: "destructive", title: "Investment Out of Range", description: `Please invest between ${formatCurrency(100)} and ${formatCurrency(10000)}.` });
        return;
    }
    addInvestment(assetId, rawAmount);
    router.push("/investments");
  };

  if (!asset) {
    return <div className="flex h-full w-full items-center justify-center">Loading...</div>;
  }

  const { name, price, change } = asset;
  
  const getInitials = (name: string) => {
    const parts = name.split(/[\s/()]+/);
    if (parts.length > 1 && parts[1]) {
        return parts[0].charAt(0) + parts[1].charAt(0);
    }
    return name.substring(0, 2).toUpperCase();
  }

  return (
    <div className="flex flex-col gap-6">
       <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
         <h1 className="text-xl font-bold">Invest</h1>
      </div>
      
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center font-bold text-xl">
                            {getInitials(name)}
                        </div>
                        <div>
                            <CardTitle className="text-2xl">{name}</CardTitle>
                            <CardDescription className="flex items-center gap-1">
                                Invest in this company and earn daily profits.
                                {change >= 0 ? <ArrowUp className="h-4 w-4 text-green-500" /> : <ArrowDown className="h-4 w-4 text-red-500" />}
                            </CardDescription>
                        </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <p className="text-2xl font-bold">{formatCurrency(price)}</p>
                        <p className={`text-sm font-semibold ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                           {change >= 0 ? '+' : ''}{formatCurrency((price * change) / 100)} ({change.toFixed(2)}%)
                        </p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="bg-muted/50 p-6 rounded-lg">
                    <CardTitle className="text-lg mb-4">Make an Investment</CardTitle>
                    <div className="grid gap-2">
                        <Label htmlFor="investmentAmount">Amount to Invest ({currency.symbol})</Label>
                        <Input 
                            id="investmentAmount"
                            type="number"
                            placeholder="100"
                            value={investmentAmount}
                            onChange={(e) => setInvestmentAmount(e.target.value)}
                            className="text-lg h-12"
                        />
                         <p className="text-xs text-muted-foreground">
                            Min: {formatCurrency(100)}, Max: {formatCurrency(10000)}
                        </p>
                        <p className="text-sm text-muted-foreground mt-2">
                            Your current balance is <span className="text-primary font-semibold">{formatCurrency(balance)}</span>
                        </p>
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                 <Button className="w-full" size="lg" onClick={handleInvestment} disabled={!investmentAmount}>
                    <Landmark className="mr-2 h-5 w-5"/>
                    Invest Now
                 </Button>
            </CardFooter>
        </Card>

    </div>
  );
}
