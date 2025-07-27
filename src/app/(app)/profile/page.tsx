
"use client";

import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { User, Camera, Copy, Share2, ArrowDown, ArrowUp, Briefcase, LandPlot, Banknote, TrendingUp } from "lucide-react";
import React, { useMemo, useState, useRef } from "react";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter } from "next/navigation";


const dailyTransactions = [
  { type: "Income", description: "Referral Signup Bonus", amount: 5.00, date: "2024-07-30" },
  { type: "Income", description: "Daily Earning", amount: 10.00, date: "2024-07-30" },
  { type: "Expense", description: "Share Purchase: Company 3", amount: -52.50, date: "2024-07-30" },
  { type: "Income", description: "Referral Click", amount: 1.00, date: "2024-07-29" },
  { type: "Income", description: "Deposit via bKash", amount: 500.00, date: "2024-07-29" },
];

export default function ProfilePage() {
  const { user, balance, companyData } = useAuth();
  const { toast } = useToast();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();


  const referralLink = useMemo(() => {
    if (!user || typeof window === 'undefined') return "";
    const code = btoa(user.identifier).slice(0, 10);
    return `${window.location.origin}/signup?ref=${code}`;
  }, [user]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink).then(() => {
      toast({
        title: "Copied to clipboard!",
        description: "Your referral link has been copied.",
      });
    }, (err) => {
        toast({
            variant: "destructive",
            title: "Failed to copy",
            description: "Could not copy the link to your clipboard.",
        });
    });
  };
  
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
         toast({
            title: "Profile picture updated!",
            description: "Your new picture has been saved.",
         });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!user) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p>Loading user data...</p>
      </div>
    );
  }

  const getInitials = (identifier: string) => {
    if (identifier) {
      return identifier.charAt(0).toUpperCase();
    }
    return <User className="h-12 w-12" />;
  };

  const userName = user.identifier.split('@')[0];

  return (
    <div className="flex flex-col items-center gap-6 pt-4">
      <div className="relative">
        <Avatar className="h-28 w-28 border-4 border-primary/20">
            <AvatarImage src={avatarUrl ?? undefined} alt="User avatar" />
            <AvatarFallback className="text-4xl bg-muted">
                {getInitials(user.identifier)}
            </AvatarFallback>
        </Avatar>
        <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
        />
        <Button 
            size="icon" 
            className="absolute bottom-0 right-0 rounded-full"
            onClick={handleAvatarClick}
        >
            <Camera className="h-5 w-5"/>
        </Button>
      </div>

      <div className="text-center">
        <h1 className="text-2xl font-bold">{userName}</h1>
        <p className="text-muted-foreground">{user.identifier}</p>
      </div>

      <Card className="w-full max-w-md text-center">
        <CardHeader>
            <CardDescription>Current Balance</CardDescription>
            <CardTitle className="text-4xl text-primary">৳{balance.toFixed(2)}</CardTitle>
        </CardHeader>
      </Card>
      
        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <Link href="/deposit" passHref className="w-full">
                <Card className="hover:bg-accent cursor-pointer h-full">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <div className="bg-primary/10 p-2 rounded-lg">
                                <Banknote className="h-5 w-5 text-primary"/>
                            </div>
                            <CardTitle className="text-lg">Deposit</CardTitle>
                        </div>
                    </CardHeader>
                </Card>
            </Link>
             <Link href="/withdraw" passHref className="w-full">
                <Card className="hover:bg-accent cursor-pointer h-full">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                             <div className="bg-primary/10 p-2 rounded-lg">
                                <LandPlot className="h-5 w-5 text-primary"/>
                            </div>
                            <CardTitle className="text-lg">Withdraw</CardTitle>
                        </div>
                    </CardHeader>
                </Card>
            </Link>
        </div>


      <Card className="w-full max-w-md">
        <CardHeader>
            <div className="flex items-center gap-2">
                <div className="bg-primary/10 p-2 rounded-lg">
                    <User className="h-5 w-5 text-primary"/>
                </div>
                <CardTitle>Refer & Earn</CardTitle>
            </div>
            <CardDescription>Share your referral link and earn rewards! Check your referral history.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <div className="flex w-full items-center space-x-2">
                <Input type="text" value={referralLink} readOnly className="bg-muted border-none"/>
                <Button size="icon" variant="outline" onClick={copyToClipboard}>
                    <Copy className="h-4 w-4" />
                </Button>
                 <Button size="icon" variant="outline">
                    <Share2 className="h-4 w-4" />
                </Button>
            </div>
            <Link href="/referral/history" className="text-sm font-medium text-primary hover:underline">
                View Referral History →
            </Link>
        </CardContent>
      </Card>

      <Card className="w-full max-w-md">
        <CardHeader>
            <div className="flex items-center gap-2">
                <TrendingUp className="h-6 w-6" />
                <CardTitle>Company Shares</CardTitle>
            </div>
             <CardDescription>Click on a company to view details and invest.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Company</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Change</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {companyData.map(company => (
                         <TableRow key={company.id} onClick={() => router.push(`/shares/${company.id}`)} className="cursor-pointer">
                            <TableCell className="font-medium">{company.name}</TableCell>
                            <TableCell className="text-right font-mono">৳{company.price.toFixed(2)}</TableCell>
                            <TableCell className={`text-right font-mono flex items-center justify-end gap-1 ${company.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                               {company.change >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                               {Math.abs(company.change).toFixed(2)}
                            </TableCell>
                         </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Daily Transactions</CardTitle>
          <CardDescription>Your recent income and expenses.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dailyTransactions.map((transaction, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="font-medium">{transaction.description}</div>
                    <div className="text-xs text-muted-foreground">{transaction.date}</div>
                  </TableCell>
                  <TableCell className={`text-right font-mono flex items-center justify-end gap-1 ${transaction.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {transaction.amount >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                    ৳{Math.abs(transaction.amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
    </div>
  );
}

    