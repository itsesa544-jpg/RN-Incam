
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
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import React, { useState, useMemo } from "react";
import { Separator } from "@/components/ui/separator";

const generateChartData = () => {
    let lastPrice = 50 + Math.random() * 50;
    const data = [];
    for (let i = 0; i < 24; i++) {
        const open = lastPrice;
        const close = open + (Math.random() - 0.5) * 5;
        const high = Math.max(open, close) + Math.random() * 2;
        const low = Math.min(open, close) - Math.random() * 2;
        lastPrice = close;
        data.push({
            hour: `${String(i).padStart(2, '0')}:00`,
            uv: [open, high, low, close],
        });
    }
    return data;
};

const chartData = generateChartData();
const latestDataPoint = chartData[chartData.length - 1].uv;
const currentPrice = latestDataPoint[3];
const previousPrice = chartData[chartData.length - 2].uv[3];
const priceChange = currentPrice - previousPrice;
const priceChangePercent = (priceChange / previousPrice) * 100;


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
            <div className="text-3xl font-bold text-primary">৳{currentPrice.toFixed(2)}</div>
             <div className={`text-sm ${priceChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%) Today
             </div>
          </div>
          
           <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart
                accessibilityLayer
                data={chartData}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
            >
                <CartesianGrid vertical={false} />
                <XAxis dataKey="hour" />
                <YAxis domain={['dataMin - 5', 'dataMax + 5']} />
                <ChartTooltip
                    cursor={true}
                    content={<ChartTooltipContent
                        labelFormatter={(value, payload) => {
                             if(payload && payload.length > 0) {
                                return `Hour: ${payload[0].payload.hour}`
                             }
                             return value
                        }}
                        formatter={(value: any, name) => {
                           if(Array.isArray(value) && value.length === 4) {
                               return [
                                `Open: ৳${value[0].toFixed(2)}`,
                                `High: ৳${value[1].toFixed(2)}`,
                                `Low: ৳${value[2].toFixed(2)}`,
                                `Close: ৳${value[3].toFixed(2)}`,
                               ]
                           }
                           return [value, name]
                        }}
                        indicator="dot"
                    />}
                />
                <Bar
                    dataKey="uv"
                    // @ts-ignore
                    shape={(props) => {
                        const { x, y, width, height, payload } = props;
                        const [open, high, low, close] = payload.uv;
                        const isGreen = close >= open;
                        const fill = isGreen ? 'hsl(var(--chart-2))' : 'hsl(var(--destructive))';
                        const yHigh = Math.min(...payload.uv);

                        const yRatio = height / (Math.max(...payload.uv) - Math.min(...payload.uv));
                        
                        const yOpen = y + (Math.max(...payload.uv) - open) * yRatio;
                        const yClose = y + (Math.max(...payload.uv) - close) * yRatio;
                        const yHighWick = y + (Math.max(...payload.uv) - high) * yRatio;
                        const yLowWick = y + (Math.max(...payload.uv) - low) * yRatio;


                        return (
                        <g>
                            <line x1={x + width / 2} y1={yHighWick} x2={x + width / 2} y2={yLowWick} stroke={fill} />
                            <rect
                                x={x}
                                y={isGreen ? yClose : yOpen}
                                width={width}
                                height={Math.abs(yOpen-yClose)}
                                fill={fill}
                            />
                        </g>
                        );
                    }}
                />
            </BarChart>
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
            <Button size="lg" variant="destructive" className="flex-1" disabled>Sell Shares</Button>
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

    