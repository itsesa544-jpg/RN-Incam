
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
import React, { useState, useEffect, useMemo } from "react";
import { ArrowDown, ArrowUp, ArrowLeft, Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

type TradeStatus = "idle" | "pending" | "win" | "loss";
type TradeDirection = "up" | "down";

const generateInitialChartData = (initialPrice: number) => {
    const data = [];
    let price = initialPrice;
    for (let i = 0; i < 20; i++) {
        data.push({ time: `-${20-i}s`, price: price });
        price += (Math.random() - 0.5) * 0.1;
    }
    return data;
}

export default function ShareDetailPage({ params }: { params: { id: string } }) {
  const assetId = params.id;
  const { balance, updateBalance, assets, getAssetById } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [asset, setAsset] = useState<Asset | null>(null);
  const [chartData, setChartData] = useState<{time: string, price: number}[]>([]);
  
  const [tradeAmount, setTradeAmount] = useState("100");
  const [tradeDuration, setTradeDuration] = useState(60); // in seconds
  const [tradeStatus, setTradeStatus] = useState<TradeStatus>('idle');
  const [tradeDirection, setTradeDirection] = useState<TradeDirection | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [entryPrice, setEntryPrice] = useState(0);
  const [exitPrice, setExitPrice] = useState(0);

  useEffect(() => {
    const foundAsset = getAssetById(assetId);
    if (foundAsset) {
      setAsset(foundAsset);
      setChartData(generateInitialChartData(foundAsset.price));
    }
  }, [assetId, getAssetById]);
  
   useEffect(() => {
      if (!asset || tradeStatus !== 'idle') return;

      const interval = setInterval(() => {
          const latestAssetData = getAssetById(asset.id);
          if (latestAssetData) {
              setAsset(latestAssetData);
              setChartData(prevData => {
                  const newData = [...prevData.slice(1), { time: 'now', price: latestAssetData.price }];
                  return newData;
              })
          }
      }, 2000);

      return () => clearInterval(interval);
  }, [asset, getAssetById, tradeStatus]);

  useEffect(() => {
      if (tradeStatus === 'pending' && countdown > 0) {
          const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
          return () => clearTimeout(timer);
      }
      if (tradeStatus === 'pending' && countdown === 0) {
          // Time's up, determine result
          const finalPrice = asset!.price;
          setExitPrice(finalPrice);

          let result: TradeStatus;
          if (tradeDirection === 'up') {
              result = finalPrice > entryPrice ? 'win' : 'loss';
          } else { // 'down'
              result = finalPrice < entryPrice ? 'win' : 'loss';
          }
          
          setTradeStatus(result);
          
          const amount = parseFloat(tradeAmount);
          const profit = amount * 0.9; // 90% profit for simplicity

          if (result === 'win') {
              updateBalance(amount + profit);
              toast({
                  title: "You Won!",
                  description: `Your prediction was correct. You earned ৳${profit.toFixed(2)}.`,
              });
          } else {
              // The amount was already deducted, so no change on loss.
              toast({
                  variant: "destructive",
                  title: "You Lost",
                  description: `Your prediction was incorrect. You lost ৳${amount.toFixed(2)}.`,
              });
          }
      }

  }, [tradeStatus, countdown, asset, entryPrice, tradeDirection, tradeAmount, updateBalance, toast]);

  if (!asset) {
    return <div className="flex h-full w-full items-center justify-center">Loading...</div>;
  }

  const handleStartTrade = (direction: TradeDirection) => {
    const amount = parseFloat(tradeAmount);

    if (isNaN(amount) || amount <= 0) {
      toast({ variant: "destructive", title: "Invalid Amount", description: "Please enter a valid trade amount." });
      return;
    }
     if (amount > balance) {
      toast({ variant: "destructive", title: "Insufficient Balance", description: `You do not have enough funds to trade ৳${amount}.` });
      return;
    }

    // Deduct from balance immediately
    updateBalance(-amount);

    setTradeDirection(direction);
    setEntryPrice(asset.price);
    setCountdown(tradeDuration);
    setTradeStatus('pending');
    
    toast({
      title: `Trade Started!`,
      description: `You are betting that the price will go ${direction} in ${tradeDuration} seconds.`,
    });
  };

  const resetTrade = () => {
    setTradeStatus('idle');
    setTradeDirection(null);
    setCountdown(0);
  }

  const { name, price, change, category } = asset;
  const previousPrice = price - change;
  const changePercent = previousPrice !== 0 ? (change / previousPrice) * 100 : 0;
  
  const getInitials = (name: string) => {
    const parts = name.split(/[\s/()]+/);
    if (parts.length > 1 && parts[1]) {
        return parts[0].charAt(0) + parts[1].charAt(0);
    }
    return name.substring(0, 2).toUpperCase();
  }

  const renderResultCard = () => (
      <Card className={cn("w-full max-w-md text-center", tradeStatus === 'win' ? "border-green-500" : "border-red-500")}>
          <CardHeader>
              <CardTitle className={cn("text-3xl", tradeStatus === 'win' ? "text-green-500" : "text-red-500")}>
                  You {tradeStatus === 'win' ? "Won" : "Lost"}!
              </CardTitle>
              <CardDescription>
                  Your prediction was {tradeStatus === 'win' ? 'correct' : 'incorrect'}.
              </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
              <p>Entry Price: ৳{entryPrice.toFixed(2)}</p>
              <p>Exit Price: ৳{exitPrice.toFixed(2)}</p>
              <p>Your Bet: <span className={cn("font-bold", tradeDirection === 'up' ? 'text-green-500' : 'text-red-500')}>{tradeDirection?.toUpperCase()}</span></p>
          </CardContent>
          <CardFooter>
              <Button onClick={resetTrade} className="w-full">
                  Trade Again
              </Button>
          </CardFooter>
      </Card>
  )

  return (
    <div className="flex flex-col gap-6">
       <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-lg">
                {getInitials(name)}
            </div>
            <h1 className="text-xl font-bold">{name}</h1>
        </div>
      </div>
      
      <Card className="h-64 w-full">
         <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
                <defs>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                 <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} 
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="price" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorUv)" />
            </AreaChart>
        </ResponsiveContainer>
      </Card>
      
      {tradeStatus === 'win' || tradeStatus === 'loss' ? renderResultCard() : (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl">
                  {tradeStatus === 'pending' ? `${countdown}s` : "Start Trading"}
              </CardTitle>
              <CardDescription>
                {tradeStatus === 'pending' ? `Betting on ${tradeDirection?.toUpperCase()}` : "Predict the price direction to earn."}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="tradeAmount">Trade Amount (৳)</Label>
                    <Input 
                        id="tradeAmount"
                        type="number"
                        placeholder="e.g., 100"
                        value={tradeAmount}
                        onChange={(e) => setTradeAmount(e.target.value)}
                        className="text-lg text-center"
                        disabled={tradeStatus === 'pending'}
                    />
                    <p className="text-xs text-muted-foreground text-center">
                        Your balance: ৳{balance.toFixed(2)} | Potential profit: ৳{(parseFloat(tradeAmount) * 0.9).toFixed(2)}
                    </p>
                </div>
                 <div className="grid gap-2">
                     <Label>Trade Duration</Label>
                     <div className="flex justify-center gap-2">
                        {[60, 180, 300].map(duration => (
                            <Button 
                                key={duration}
                                variant={tradeDuration === duration ? 'default' : 'outline'}
                                onClick={() => setTradeDuration(duration)}
                                disabled={tradeStatus === 'pending'}
                            >
                                <Timer className="mr-2 h-4 w-4" /> {duration / 60} min
                            </Button>
                        ))}
                     </div>
                 </div>
            </CardContent>
            <CardFooter className="grid grid-cols-2 gap-4">
                 <Button
                  className="w-full h-16 text-lg bg-green-500 hover:bg-green-600 text-white"
                  onClick={() => handleStartTrade('up')}
                  disabled={tradeStatus === 'pending'}
                 >
                  <ArrowUp className="mr-2 h-6 w-6" />
                  Up
                </Button>
                <Button
                  className="w-full h-16 text-lg bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => handleStartTrade('down')}
                  disabled={tradeStatus === 'pending'}
                 >
                  <ArrowDown className="mr-2 h-6 w-6" />
                  Down
                </Button>
            </CardFooter>
        </Card>
      )}

    </div>
  );
}

    