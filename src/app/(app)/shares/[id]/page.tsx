
"use client";

import { useAuth, CompanyData } from "@/context/auth-context";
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
import React, { useState, useMemo, useEffect } from "react";
import { Separator } from "@/components/ui/separator";

// This function can be moved to a utility file if needed elsewhere
const generateChartDataForCompany = (initialPrice: number) => {
    let lastPrice = initialPrice;
    const data = [];
    for (let i = 0; i < 24; i++) {
        const open = lastPrice;
        // Smaller, more realistic fluctuations
        const close = open + (Math.random() - 0.5) * (initialPrice * 0.1); 
        const high = Math.max(open, close) + Math.random() * (initialPrice * 0.05);
        const low = Math.min(open, close) - Math.random() * (initialPrice * 0.05);
        lastPrice = close;
        data.push({
            hour: `${String(i).padStart(2, '0')}:00`,
            uv: [open, high, low, close],
        });
    }
    return data;
};


const chartConfig = {
  price: {
    label: "Price",
    color: "hsl(var(--chart-1))",
  },
} satisfies React.ComponentProps<typeof ChartContainer>["config"];

export default function ShareDetailPage({ params }: { params: { id: string } }) {
  const companyId = params.id;
  const { balance, updateBalance, addInvestment, companyData } = useAuth();
  const { toast } = useToast();
  const [buyAmount, setBuyAmount] = useState("");
  
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const foundCompany = companyData.find(c => c.id.toString() === companyId);
    if (foundCompany) {
        setCompany(foundCompany);
        // Generate chart data based on the company's current price
        setChartData(generateChartDataForCompany(foundCompany.price));
    }
  }, [companyId, companyData]);


  const { currentPrice, priceChange, priceChangePercent } = useMemo(() => {
    if (!chartData || chartData.length < 2) {
      return { currentPrice: 0, priceChange: 0, priceChangePercent: 0 };
    }
    const latestDataPoint = chartData[chartData.length - 1].uv;
    const previousDataPoint = chartData[chartData.length - 2].uv;
    const currentPrice = latestDataPoint[3];
    const previousPrice = previousDataPoint[3];
    const priceChange = currentPrice - previousPrice;
    const priceChangePercent = previousPrice !== 0 ? (priceChange / previousPrice) * 100 : 0;

    return { currentPrice, priceChange, priceChangePercent };
  }, [chartData]);


  if (!company) {
    return <div>Loading company data...</div>;
  }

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
        companyName: company.name,
        amount,
    });

    toast({
        title: "Purchase Successful!",
        description: `You have successfully purchased ৳${amount.toFixed(2)} worth of shares in ${company.name}.`,
    });

    setBuyAmount("");
  };


  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-4xl">{company.name}</CardTitle>
          <CardDescription>
            Detailed view of the share performance for {company.name}.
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
                        if (!payload || !payload.uv) return null;
                        const [open, high, low, close] = payload.uv;
                        const isGreen = close >= open;
                        const fill = isGreen ? 'hsl(var(--chart-2))' : 'hsl(var(--destructive))';
                        
                        const yMax = Math.max(...payload.uv);
                        const yMin = Math.min(...payload.uv);
                        const yRange = yMax - yMin;

                        if (yRange === 0) return null; // Avoid division by zero

                        const yRatio = height / yRange;
                        
                        const yOpen = y + (yMax - open) * yRatio;
                        const yClose = y + (yMax - close) * yRatio;
                        const yHighWick = y + (yMax - high) * yRatio;
                        const yLowWick = y + (yMax - low) * yRatio;

                        return (
                        <g>
                            <line x1={x + width / 2} y1={yHighWick} x2={x + width / 2} y2={yLowWick} stroke={fill} strokeWidth={2} />
                            <rect
                                x={x}
                                y={isGreen ? yClose : yOpen}
                                width={width}
                                height={Math.max(1, Math.abs(yOpen-yClose))}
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
            <CardTitle>About {company.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
                This is a placeholder description for {company.name}. In a real application, this section would contain detailed information about the company's business, financial health, and market position.
            </p>
          </CardContent>
        </Card>
    </div>
  );
}
