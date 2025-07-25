
"use client";

import { useAuth } from "@/context/auth-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import React, { useState } from "react";
import { Separator } from "@/components/ui/separator";

const generateChartData = () => {
  return Array.from({ length: 30 }, (_, i) => ({
    date: `Day ${i + 1}`,
    price: 100 + Math.random() * 50 + i * 2 - Math.random() * 10,
  }));
};

const chartData = generateChartData();

const chartConfig = {
  price: {
    label: "Price",
    color: "hsl(var(--chart-1))",
  },
} satisfies React.ComponentProps<typeof ChartContainer>["config"];

export default function ShareDetailPage({ params }: { params: { id: string } }) {
  const companyId = params.id;
  const { balance, updateBalance, addInvestment } = useAuth();
  const { toast } = useToast();
  const [buyAmount, setBuyAmount] = useState("");
  
  // This would come from an API in a real app
  const sharePrice = 9.00;
  const companyName = `Company ${companyId}`;

  const handleBuyShares = () => {
    const amount = parseFloat(buyAmount);

    if (isNaN(amount)) {
        toast({ variant: "destructive", title: "Invalid Amount", description: "Please enter a valid number."});
        return;
    }
    if (amount < 100) {
        toast({ variant: "destructive", title: "Minimum Amount", description: "Minimum purchase amount is ৳100."});
        return;
    }
    if (amount > 10000) {
        toast({ variant: "destructive", title: "Maximum Amount", description: "Maximum purchase amount is ৳10,000 per transaction."});
        return;
    }
    if (amount > balance) {
        toast({ variant: "destructive", title: "Insufficient Balance", description: `You do not have enough funds to buy ৳${amount} worth of shares.`});
        return;
    }

    // Deduct from balance
    updateBalance(-amount);

    // Add to investments
    addInvestment({
        companyId,
        companyName,
        amount,
    });

    toast({
        title: "Purchase Successful!",
        description: `You have successfully purchased ৳${amount.toFixed(2)} worth of shares in ${companyName}.`,
    });

    setBuyAmount("");
  };


  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-4xl">{companyName}</CardTitle>
          <CardDescription>
            Detailed view of the share performance for {companyName}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="text-3xl font-bold text-primary">৳{sharePrice.toFixed(2)}</div>
            <div className="text-sm text-green-500">+0.12 (1.35%) Today</div>
          </div>
          
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <AreaChart
              accessibilityLayer
              data={chartData}
              margin={{
                left: 12,
                right: 12,
              }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent 
                    indicator="dot" 
                    formatter={(value) => `৳${Number(value).toFixed(2)}`}
                />}
              />
              <Area
                dataKey="price"
                type="natural"
                fill="var(--color-price)"
                fillOpacity={0.4}
                stroke="var(--color-price)"
                stackId="a"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Trade Shares</CardTitle>
            <CardDescription>Buy or sell shares for this company.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <div>
                <p className="text-sm text-muted-foreground">Your Current Balance</p>
                <p className="text-2xl font-bold">৳{balance.toFixed(2)}</p>
            </div>
            
            <Separator />
            
            <div className="grid gap-2">
                <Label htmlFor="buyAmount" className="text-base">Buy Shares</Label>
                <p className="text-xs text-muted-foreground">
                    Enter the amount of shares you want to purchase. Minimum ৳100.
                </p>
                <Input 
                    id="buyAmount"
                    type="number"
                    placeholder="e.g., 500"
                    value={buyAmount}
                    onChange={(e) => setBuyAmount(e.target.value)}
                />
            </div>
        </CardContent>
        <CardFooter className="flex gap-4">
            <Button size="lg" className="flex-1" onClick={handleBuyShares}>Buy Shares</Button>
            <Button size="lg" variant="outline" className="flex-1" disabled>Sell Shares</Button>
        </CardFooter>
      </Card>

       <Card>
          <CardHeader>
            <CardTitle>About {companyName}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
                This is a placeholder description for {companyName}. In a real application, this section would contain detailed information about the company's business, financial health, and market position.
            </p>
          </CardContent>
        </Card>
    </div>
  );
}
