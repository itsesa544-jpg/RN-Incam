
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
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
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

const generateInitialChartData = (initialPrice: number) => {
    const data = [];
    let price = initialPrice;
    for (let i = 0; i < 20; i++) {
        const time = new Date();
        time.setSeconds(time.getSeconds() - (20 - i) * 2);
        data.push({ time: time.toLocaleTimeString(), price: price });
        price += (Math.random() - 0.5) * (price * 0.005);
    }
    return data;
}


export default function ShareDetailPage({ params }: { params: { id: string } }) {
  const { id: assetId } = React.use(params);
  const { balance, assets, getAssetById, addInvestment } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [asset, setAsset] = useState<Asset | null>(null);
  const [chartData, setChartData] = useState<{time: string, price: number}[]>([]);
  const [investmentAmount, setInvestmentAmount] = useState("");

  useEffect(() => {
    const foundAsset = getAssetById(assetId);
    if (foundAsset) {
      setAsset(foundAsset);
      setChartData(generateInitialChartData(foundAsset.price));
    }
  }, [assetId, getAssetById]);

   useEffect(() => {
      if (!asset) return;

      const interval = setInterval(() => {
          const latestAssetData = getAssetById(asset.id);
          if (latestAssetData) {
              setAsset(latestAssetData);
              setChartData(prevData => {
                  const newData = [...prevData.slice(1), { time: new Date().toLocaleTimeString(), price: latestAssetData.price }];
                  return newData;
              })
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
    if (amount > balance) {
      toast({ variant: "destructive", title: "Insufficient Balance", description: `You cannot invest more than your current balance.` });
      return;
    }
    addInvestment(assetId, amount);
    router.push("/investments");
  };

  if (!asset) {
    return <div className="flex h-full w-full items-center justify-center">Loading...</div>;
  }

  const { name, price, change, category } = asset;
  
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
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-lg">
                {getInitials(name)}
            </div>
            <div>
                 <h1 className="text-xl font-bold">{name}</h1>
                 <p className="text-sm text-muted-foreground">{category}</p>
            </div>
        </div>
        <div className="ml-auto text-right">
            <p className="text-lg font-bold">৳{price.toFixed(2)}</p>
            <p className={`text-sm font-semibold ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {change.toFixed(2)}%
            </p>
        </div>
      </div>
      
      <Card className="h-64 w-full">
         <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
                <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor={change >= 0 ? "var(--chart-2)" : "var(--chart-3)"} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={change >= 0 ? "var(--chart-2)" : "var(--chart-3)"} stopOpacity={0}/>
                    </linearGradient>
                </defs>
                 <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} 
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                    formatter={(value: number) => [`৳${value.toFixed(2)}`, "Price"]}
                />
                 <XAxis dataKey="time" hide />
                 <YAxis domain={['dataMin', 'dataMax']} hide/>
                <Area type="monotone" dataKey="price" stroke={change >= 0 ? "hsl(var(--chart-2))" : "hsl(var(--chart-3))"} fillOpacity={1} fill="url(#colorPrice)" />
            </AreaChart>
        </ResponsiveContainer>
      </Card>
      
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
              <CardTitle>Invest in {name}</CardTitle>
              <CardDescription>
                Enter the amount you want to invest in this asset.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="investmentAmount">Investment Amount (৳)</Label>
                    <Input 
                        id="investmentAmount"
                        type="number"
                        placeholder="e.g., 1000"
                        value={investmentAmount}
                        onChange={(e) => setInvestmentAmount(e.target.value)}
                        className="text-lg"
                    />
                    <p className="text-xs text-muted-foreground">
                        Your available balance: ৳{balance.toFixed(2)}
                    </p>
                </div>
            </CardContent>
            <CardFooter>
                 <Button className="w-full" size="lg" onClick={handleInvestment} disabled={!investmentAmount}>
                    Invest Now
                 </Button>
            </CardFooter>
        </Card>

    </div>
  );
}
