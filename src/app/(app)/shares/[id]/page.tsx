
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

const generateInitialChartData = (initialPrice: number) => {
    let lastPrice = initialPrice;
    const data = [];
    for (let i = 0; i < 23; i++) { // Start with 23 data points
        const open = lastPrice;
        const close = open + (Math.random() - 0.5) * (initialPrice * 0.1); 
        const high = Math.max(open, close) + Math.random() * (initialPrice * 0.05);
        const low = Math.min(open, close) - Math.random() * (initialPrice * 0.05);
        lastPrice = close > 0 ? close : 0.01;
        data.push({
            hour: `${String(i).padStart(2, '0')}:00`,
            uv: [open, high, low, lastPrice],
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
        // Generate initial chart data only once
        if (chartData.length === 0) {
            setChartData(generateInitialChartData(foundCompany.price));
        }
    }
  }, [companyId, companyData, chartData.length]);


  useEffect(() => {
      if (!company) return;

      const interval = setInterval(() => {
          const latestCompanyData = companyData.find(c => c.id === company.id);
          if (latestCompanyData) {
              setChartData(prevData => {
                  const now = new Date();
                  const newHour = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                  
                  const lastDataPoint = prevData.length > 0 ? prevData[prevData.length - 1].uv[3] : latestCompanyData.price;
                  
                  const newDataPoint = {
                      hour: newHour,
                      uv: [
                          lastDataPoint, // open
                          Math.max(lastDataPoint, latestCompanyData.price), // high
                          Math.min(lastDataPoint, latestCompanyData.price), // low
                          latestCompanyData.price // close
                      ]
                  };
                  
                  const newData = [...prevData.slice(1), newDataPoint];
                  return newData;
              });
          }
      }, 3000); // Same interval as auth context

      return () => clearInterval(interval);
  }, [company, companyData]);


  const { currentPrice, priceChange, priceChangePercent } = useMemo(() => {
    if (!company) {
      return { currentPrice: 0, priceChange: 0, priceChangePercent: 0 };
    }
    
    // Use the live company data for the header
    const currentPrice = company.price;
    const priceChange = company.change;
    const previousPrice = currentPrice - priceChange;
    const priceChangePercent = previousPrice !== 0 ? (priceChange / previousPrice) * 100 : 0;

    return { currentPrice, priceChange, priceChangePercent };
  }, [company]);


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
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} allowDataOverflow hide />
                <ChartTooltip
                    cursor={true}
                    content={<ChartTooltipContent
                        labelFormatter={(value, payload) => {
                             if(payload && payload.length > 0) {
                                return `Time: ${payload[0].payload.hour}`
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
                        
                        // This logic is complex, let's use recharts' built-in calculations
                        const yHigh = y;
                        const yLow = y;
                        const yOpen = y;
                        const yClose = y;

                        // Simplified rendering logic as recharts handles positioning
                        const candleY = Math.min(props.y, props.y + props.height);
                        const candleHeight = Math.max(1, Math.abs(props.height));

                        return (
                        <g>
                            <line x1={x + width / 2} y1={y} x2={x + width / 2} y2={y + height} stroke={fill} strokeWidth={1} />
                            <rect
                                x={x}
                                y={candleY}
                                width={width}
                                height={candleHeight}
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
