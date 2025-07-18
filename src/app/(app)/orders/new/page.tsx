"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ThumbsUp, Users, PlayCircle, MessageSquare, Clock, DollarSign, Send } from "lucide-react";

const services = [
  { value: "followers", label: "Followers", icon: Users, pricePer1000: 5.00, timePer1000: 24 },
  { value: "likes", label: "Likes", icon: ThumbsUp, pricePer1000: 2.50, timePer1000: 6 },
  { value: "views", label: "Views", icon: PlayCircle, pricePer1000: 0.10, timePer1000: 1 },
  { value: "comments", label: "Comments", icon: MessageSquare, pricePer1000: 10.00, timePer1000: 48 },
];

const formSchema = z.object({
  link: z.string().url({ message: "Please enter a valid TikTok URL." }),
  service: z.string().min(1, { message: "Please select a service." }),
  quantity: z.coerce.number().int().min(100, { message: "Minimum quantity is 100." }),
});

export default function NewOrderPage() {
  const { toast } = useToast();
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      link: "",
      quantity: 1000,
    },
  });

  const { watch, getValues } = form;

  watch(([service, quantity]) => {
    const values = getValues();
    const selectedService = services.find(s => s.value === values.service);
    if (selectedService && values.quantity > 0) {
      const price = (values.quantity / 1000) * selectedService.pricePer1000;
      const time = (values.quantity / 1000) * selectedService.timePer1000;
      setEstimatedPrice(price);
      setEstimatedTime(time);
    } else {
      setEstimatedPrice(0);
      setEstimatedTime(0);
    }
  });
  
  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    toast({
      title: "Order Submitted!",
      description: `Your order for ${values.quantity} ${values.service} has been placed.`,
    });
    form.reset();
  }

  return (
    <div className="flex flex-col gap-8">
       <div>
          <h1 className="text-3xl font-bold tracking-tight">Create New Order</h1>
          <p className="text-muted-foreground">
            Boost your TikTok content with our services.
          </p>
        </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
              <CardDescription>
                Fill out the form below to place a new order.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <FormField
                control={form.control}
                name="link"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>TikTok Link</FormLabel>
                    <FormControl>
                      <Input placeholder="https://www.tiktok.com/@user/video/123..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid md:grid-cols-2 gap-6">
                 <FormField
                  control={form.control}
                  name="service"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a service..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {services.map(s => (
                             <SelectItem key={s.value} value={s.value}>
                               <div className="flex items-center gap-2">
                                 <s.icon className="h-4 w-4 text-muted-foreground" />
                                 <span>{s.label}</span>
                               </div>
                             </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input type="number" min="100" step="100" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Card className="bg-secondary/50">
                <CardHeader>
                  <CardTitle className="text-lg">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-sm">
                   <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      <span>Estimated Price:</span>
                   </div>
                   <div className="font-semibold text-right">${estimatedPrice.toFixed(2)}</div>
                   <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Estimated Time:</span>
                   </div>
                   <div className="font-semibold text-right">~{estimatedTime.toFixed(0)} hours</div>
                </CardContent>
              </Card>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="ml-auto">
                <Send className="mr-2 h-4 w-4" />
                Submit Order
              </Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </div>
  );
}
