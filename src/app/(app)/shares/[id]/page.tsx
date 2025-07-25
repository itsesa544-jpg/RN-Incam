
"use client";

import {
  Card,
  CardContent,
  CardDescription,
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

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-4xl">Company {companyId}</CardTitle>
          <CardDescription>
            Detailed view of the share performance for Company {companyId}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="text-3xl font-bold text-primary">৳145.67</div>
            <div className="text-sm text-green-500">+2.34 (1.63%) Today</div>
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

          <div className="grid grid-cols-2 gap-4">
            <Button size="lg">Buy Shares</Button>
            <Button size="lg" variant="outline">Sell Shares</Button>
          </div>

        </CardContent>
      </Card>
      
       <Card>
          <CardHeader>
            <CardTitle>About Company {companyId}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
                This is a placeholder description for Company {companyId}. In a real application, this section would contain detailed information about the company's business, financial health, and market position.
            </p>
          </CardContent>
        </Card>
    </div>
  );
}
