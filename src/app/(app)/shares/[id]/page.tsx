
"use client";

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
import React, { useState, useEffect } from "react";
import { ArrowDown, ArrowUp, Briefcase, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ShareDetailPage({ params }: { params: { id: string } }) {
  const assetId = params.id;
  const { balance, updateBalance, addInvestment, assets, getAssetById } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [investmentAmount, setInvestmentAmount] = useState("100");
  const [asset, setAsset] = useState<Asset | null>(null);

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
      }, 3000);

      return () => clearInterval(interval);
  }, [asset, getAssetById]);

  if (!asset) {
    return <div className="flex h-full w-full items-center justify-center">Loading...</div>;
  }

  const handleInvest = () => {
    const amount = parseFloat(investmentAmount);

    if (isNaN(amount) || amount < 100) {
      toast({ variant: "destructive", title: "Invalid Amount", description: "Minimum investment is ৳100." });
      return;
    }
     if (amount > balance) {
      toast({ variant: "destructive", title: "Insufficient Balance", description: `You do not have enough funds to invest ৳${amount}.` });
      return;
    }
     if (amount > 10000) {
        toast({ variant: "destructive", title: "Investment Limit Exceeded", description: `You cannot invest more than ৳10,000 at a time.` });
        return;
    }

    // Deduct from balance
    updateBalance(-amount);

    // Add to investments list
    addInvestment({
      assetId: asset.id,
      assetName: asset.name,
      amount: amount,
    });

    toast({
      title: "Investment Successful!",
      description: `You invested ৳${amount.toFixed(2)} in ${asset.name}.`,
    });

    // Navigate to investments page to see the new investment
    router.push('/investments');
  };

  const { name, price, change, category } = asset;
  const previousPrice = price - change;
  const changePercent = previousPrice !== 0 ? (change / previousPrice) * 100 : 0;
  
  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length > 1) {
        return parts[0].charAt(0) + parts[1].charAt(0);
    }
    return name.substring(0, 2);
  }

  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold">{name}</h1>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
                 <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-lg">
                        {getInitials(name)}
                    </div>
                    <CardTitle className="text-2xl">{name}</CardTitle>
                </div>
                <CardDescription className="mt-2">Invest in this {category} and earn daily profits.</CardDescription>
            </div>
             <div className="text-right">
                <div className="text-3xl font-bold text-primary">৳{price.toFixed(2)}</div>
                <div className={`text-sm font-semibold flex items-center justify-end ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {change >= 0 ? <ArrowUp size={16} className="mr-1" /> : <ArrowDown size={16} className="mr-1" />}
                    {change.toFixed(2)} ({changePercent.toFixed(2)}%)
                </div>
             </div>
          </div>
        </CardHeader>
        <CardContent>
            <div className="p-6 rounded-lg bg-muted/50">
                <h3 className="text-lg font-semibold mb-4">Make an Investment</h3>
                <div className="grid gap-4">
                     <div className="grid gap-2">
                        <Label htmlFor="investmentAmount">Amount to Invest (৳)</Label>
                        <Input 
                            id="investmentAmount"
                            type="number"
                            placeholder="e.g., 100"
                            value={investmentAmount}
                            onChange={(e) => setInvestmentAmount(e.target.value)}
                            className="text-lg"
                        />
                         <p className="text-xs text-muted-foreground">Min: ৳100, Max: ৳10,000</p>
                    </div>
                    <p className="text-sm text-center text-muted-foreground">
                        Your current balance is <span className="font-bold text-primary">৳{balance.toFixed(2)}</span>.
                    </p>
                </div>
            </div>
        </CardContent>
        <CardFooter>
             <Button
              className="w-full h-12 text-lg"
              onClick={handleInvest}
             >
              <Briefcase className="mr-2 h-5 w-5" />
              Invest Now
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
