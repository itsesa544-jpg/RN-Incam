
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
import { ArrowDown, ArrowUp } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


const generateInitialChartData = (initialPrice: number) => {
    let lastPrice = initialPrice;
    const data = [];
    for (let i = 0; i < 40; i++) { 
        const open = lastPrice;
        const close = open + (Math.random() - 0.5) * (initialPrice * 0.1); 
        const high = Math.max(open, close) + Math.random() * (initialPrice * 0.05);
        const low = Math.min(open, close) - Math.random() * (initialPrice * 0.05);
        lastPrice = close > 0 ? close : 0.01;
        data.push({
            time: new Date(Date.now() - (40 - i) * 15000).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
            uv: [open, high, low, lastPrice],
        });
    }
    return data;
};


const chartConfig = {
  price: {
    label: "Price",
  },
} satisfies React.ComponentProps<typeof ChartContainer>["config"];

export default function ShareDetailPage({ params }: { params: { id: string } }) {
  const companyId = params.id;
  const { balance, updateBalance, addInvestment, companyData } = useAuth();
  const { toast } = useToast();
  
  const [tradeAmount, setTradeAmount] = useState("100");
  const [tradeDuration, setTradeDuration] = useState("60"); // in seconds
  const [activeTrade, setActiveTrade] = useState<{direction: 'up' | 'down', entryPrice: number, expiry: number} | null>(null);
  const [countdown, setCountdown] = useState(0);


  const [company, setCompany] = useState<CompanyData | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const foundCompany = companyData.find(c => c.id.toString() === companyId);
    if (foundCompany) {
        setCompany(foundCompany);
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
              setCompany(latestCompanyData);
              setChartData(prevData => {
                  const now = new Date();
                  const newTime = now.toLocaleTimeString([], { minute: '2-digit', second: '2-digit' });
                  
                  const lastDataPoint = prevData.length > 0 ? prevData[prevData.length - 1].uv[3] : latestCompanyData.price;
                  
                  const newDataPoint = {
                      time: newTime,
                      uv: [
                          lastDataPoint,
                          Math.max(lastDataPoint, latestCompanyData.price),
                          Math.min(lastDataPoint, latestCompanyData.price),
                          latestCompanyData.price
                      ]
                  };
                  
                  return [...prevData.slice(1), newDataPoint];
              });
          }
      }, 3000);

      return () => clearInterval(interval);
  }, [company, companyData]);
  
  // Countdown timer effect
   useEffect(() => {
    if (activeTrade) {
      const interval = setInterval(() => {
        const timeLeft = Math.round((activeTrade.expiry - Date.now()) / 1000);
        setCountdown(timeLeft > 0 ? timeLeft : 0);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [activeTrade]);
  
  // Check for trade result
   useEffect(() => {
    if (activeTrade && Date.now() > activeTrade.expiry) {
      const currentPrice = company?.price ?? 0;
      const { direction, entryPrice } = activeTrade;
      const tradeAmountNum = parseFloat(tradeAmount);
      let payout = 0;
      let resultMessage = "";

      if (direction === 'up' && currentPrice > entryPrice) {
        payout = tradeAmountNum * 1.9; // 90% profit
        resultMessage = `You won! Price went up. You earned ৳${(payout - tradeAmountNum).toFixed(2)}.`;
      } else if (direction === 'down' && currentPrice < entryPrice) {
        payout = tradeAmountNum * 1.9; // 90% profit
        resultMessage = `You won! Price went down. You earned ৳${(payout - tradeAmountNum).toFixed(2)}.`;
      } else {
         payout = 0; // Lost the trade
         resultMessage = `You lost. The price didn't go in your favor.`;
      }
      
      updateBalance(payout);
      
      toast({
        title: "Trade Finished",
        description: resultMessage,
      });

      setActiveTrade(null);
    }
  }, [company, activeTrade, toast, updateBalance, tradeAmount]);


  if (!company) {
    return <div className="flex h-full w-full items-center justify-center">Loading...</div>;
  }

  const handlePlaceTrade = (direction: 'up' | 'down') => {
    const amount = parseFloat(tradeAmount);

    if (isNaN(amount) || amount <= 0) {
        toast({ variant: "destructive", title: "Invalid Amount", description: "Please enter a valid amount."});
        return;
    }
     if (amount > balance) {
        toast({ variant: "destructive", title: "Insufficient Balance", description: `You do not have enough funds.`});
        return;
    }
    if (activeTrade) {
        toast({ variant: "destructive", title: "Active Trade", description: `Please wait for the current trade to finish.`});
        return;
    }

    // Deduct from balance
    updateBalance(-amount);

    const expiryTime = Date.now() + parseInt(tradeDuration) * 1000;
    setCountdown(parseInt(tradeDuration));
    setActiveTrade({
      direction,
      entryPrice: company.price,
      expiry: expiryTime,
    });

    toast({
        title: "Trade Placed!",
        description: `You placed a ৳${amount.toFixed(2)} '${direction.toUpperCase()}' trade.`,
    });
  };

  const { price, change } = company;
  const previousPrice = price - change;
  const changePercent = previousPrice !== 0 ? (change / previousPrice) * 100 : 0;

  return (
    <div className="flex flex-col gap-4">
      <Card className="border-0 shadow-none bg-transparent">
        <CardHeader className="p-2 md:p-4">
            <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-bold text-lg">
                        {company.name.charAt(0)}
                    </div>
                    <CardTitle className="text-xl md:text-2xl">{company.name}</CardTitle>
                </div>
                 <div className="text-xl md:text-2xl font-bold text-primary">৳{price.toFixed(2)}</div>
                 <div className={`text-sm font-semibold flex items-center ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {change >= 0 ? <ArrowUp size={16} className="mr-1" /> : <ArrowDown size={16} className="mr-1" />}
                    {change.toFixed(2)} ({changePercent.toFixed(2)}%)
                 </div>
            </div>
        </CardHeader>
        <CardContent className="p-0">
           <ChartContainer config={chartConfig} className="h-[300px] md:h-[400px] w-full">
            <BarChart
                accessibilityLayer
                data={chartData}
                margin={{ top: 5, right: 5, bottom: 5, left: -30 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted) / 0.5)" />
                <XAxis dataKey="time" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickLine={{ stroke: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} allowDataOverflow tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <ChartTooltip
                    cursor={{fill: 'hsl(var(--muted)/0.3)'}}
                    content={<ChartTooltipContent
                        labelFormatter={(value, payload) => payload?.[0]?.payload.time}
                        formatter={(value: any) => {
                           if(Array.isArray(value) && value.length === 4) {
                               return [
                                <div key="open">Open: <span className="font-bold">৳{value[0].toFixed(2)}</span></div>,
                                <div key="high">High: <span className="font-bold">৳{value[1].toFixed(2)}</span></div>,
                                <div key="low">Low: <span className="font-bold">৳{value[2].toFixed(2)}</span></div>,
                                <div key="close">Close: <span className="font-bold">৳{value[3].toFixed(2)}</span></div>,
                               ]
                           }
                           return value
                        }}
                        indicator="dot"
                    />}
                />
                <Bar
                    dataKey="uv"
                    shape={(props) => {
                        const { x, y, width, height, payload } = props;
                        if (!payload || !payload.uv) return null;
                        const [open, high, low, close] = payload.uv;
                        
                        const isGreen = close >= open;
                        const fill = isGreen ? 'hsl(var(--chart-2))' : 'hsl(var(--chart-3))';
                        const candleY = isGreen ? y + height : y;
                        const candleHeight = Math.max(1, isGreen ? -height : height);
                        
                        const highWickY = y;
                        const lowWickY = y + height;

                        return (
                        <g stroke={fill} strokeWidth={1} fill={fill}>
                            <line x1={x + width / 2} y1={y + (high - Math.max(open, close))} x2={x + width / 2} y2={y} />
                            <line x1={x + width / 2} y1={y + (low - Math.min(open,close))} x2={x + width / 2} y2={y + height} />
                             <rect
                                x={x}
                                y={candleY}
                                width={width}
                                height={candleHeight}
                            />
                        </g>
                        );
                    }}
                />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-card border">
        <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="duration">Duration</Label>
                 <Select onValueChange={setTradeDuration} defaultValue={tradeDuration} disabled={!!activeTrade}>
                  <SelectTrigger id="duration">
                    <SelectValue placeholder="Time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="60">1 Min</SelectItem>
                    <SelectItem value="180">3 Min</SelectItem>
                    <SelectItem value="300">5 Min</SelectItem>
                  </SelectContent>
                </Select>
            </div>
             <div className="grid gap-2">
                <Label htmlFor="tradeAmount">Amount (৳)</Label>
                <Input 
                    id="tradeAmount"
                    type="number"
                    placeholder="e.g., 100"
                    value={tradeAmount}
                    onChange={(e) => setTradeAmount(e.target.value)}
                    disabled={!!activeTrade}
                    className="text-lg"
                />
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <Button
              variant="destructive"
              className="h-auto py-4 text-lg bg-red-600 hover:bg-red-700 text-white"
              onClick={() => handlePlaceTrade('down')}
              disabled={!!activeTrade}
            >
              <ArrowDown className="mr-2 h-6 w-6" />
              Down
            </Button>
             <Button
              className="h-auto py-4 text-lg bg-green-600 hover:bg-green-700 text-white"
              onClick={() => handlePlaceTrade('up')}
              disabled={!!activeTrade}
             >
              <ArrowUp className="mr-2 h-6 w-6" />
              Up
            </Button>
        </div>
      </div>
      
       {activeTrade && (
         <Card className="w-full max-w-md mx-auto animate-pulse">
            <CardHeader>
                <CardTitle className="text-center text-primary">Trade in Progress...</CardTitle>
                <CardDescription className="text-center text-xl font-mono">
                    {countdown}s
                </CardDescription>
            </CardHeader>
         </Card>
       )}

    </div>
  );
}
