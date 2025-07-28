
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useAuth, ReferralStats } from '@/context/auth-context';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, ArrowLeft, Award, MousePointerClick, Users, Banknote, LandPlot, Copy } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from '@/lib/utils';

const REWARD_PER_CLICK = 1;
const REWARD_PER_SIGNUP = 5;

const BkashIcon = () => (
    <svg width="24" height="24" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
        <path fill="#e2136e" d="M465.48 226.71L322.9 84.12c-17.05-17.05-39.6-26.63-63.61-26.62-49.98 0-90.58 40.6-90.58 90.58v207.23h-1.5c-4.22 0-7.63 3.42-7.63 7.63v1.5c0 4.22 3.42 7.63 7.63 7.63h1.5v15.26c0 4.21 3.42 7.63 7.63 7.63h30.52c4.21 0 7.63-3.42 7.63-7.63v-15.26h15.26c4.21 0 7.63-3.42 7.63-7.63v-30.52c0-4.21-3.42-7.63-7.63-7.63h-15.26v-15.25c0-4.21-3.42-7.63-7.63-7.63h-30.52c-4.21 0-7.63 3.42-7.63 7.63v15.25h-1.5V148.08c0-33.4 27.2-60.6 60.6-60.6s60.6 27.2 60.6 60.6v207.23h-30.52c-4.21 0-7.63 3.42-7.63 7.63v1.5c0 4.22 3.42 7.63 7.63 7.63h30.52v15.26c0 4.21 3.42 7.63 7.63 7.63h30.52c4.21 0 7.63-3.42 7.63-7.63v-15.26h15.26c4.21 0 7.63-3.42 7.63-7.63v-30.52c0-4.21-3.42-7.63-7.63-7.63h-15.26v-15.25c0-4.21-3.42-7.63-7.63-7.63h-30.52c-4.21 0-7.63 3.42-7.63 7.63v15.25h-1.5V148.08c0-49.98-40.6-90.58-90.58-90.58-24.01 0-46.56 9.58-63.61 26.62L46.52 285.29c-33.15 33.15-33.15 87.03 0 120.18l142.58 142.58c17.05 17.05 39.6 26.63 63.61 26.62 49.98 0 90.58-40.6 90.58-90.58v-1.5h1.5c4.22 0 7.63-3.42 7.63-7.63v-1.5c0-4.22-3.42-7.63-7.63-7.63h-1.5v-15.26c0-4.21-3.42-7.63-7.63-7.63h-30.52c-4.21 0-7.63 3.42-7.63 7.63v15.26h-15.26c-4.21 0-7.63 3.42-7.63 7.63v30.52c0 4.21 3.42 7.63 7.63 7.63h15.26v15.25c0 4.21 3.42 7.63 7.63 7.63h30.52c4.21 0 7.63-3.42 7.63 7.63v-15.25h1.5v1.5c0 33.4 27.2 60.6 60.6 60.6 23.39 0 45.4-9.27 61.8-25.67l144.38-144.38c32.25-32.24 32.25-84.57 0-116.82z"/>
    </svg>
);

const NagadIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0z" fill="#f58220"/>
        <path d="M12.012 3.93c-4.303 0-7.85 3.46-7.85 7.728 0 4.27 3.547 7.73 7.85 7.73 4.304 0 7.85-3.46 7.85-7.73 0-4.268-3.546-7.728-7.85-7.728zm-3.084 4.54h6.168c.27 0 .49.22.49.49v1.22c0 .27-.22.49-.49.49h-2.146v.49c0 .27-.22.49-.49.49h-1.22c-.27 0-.49-.22-.49-.49v-.49H8.928c-.27 0-.49-.22-.49-.49V8.96c0-.27.22-.49.49-.49zm1.47 4.144h3.228c.27 0 .49.22.49.49v1.22c0 .27-.22.49-.49.49h-3.228c-.27 0-.49-.22-.49-.49v-1.22c0-.27.22-.49.49-.49z" fill="#fff"/>
    </svg>
);

const adminTabs = [
    { value: "deposits", label: "Deposits", icon: Banknote },
    { value: "withdrawals", label: "Withdrawals", icon: LandPlot },
    { value: "users", label: "Users", icon: Users },
    { value: "referrals", label: "Referrals", icon: Award },
];

interface ReferralInfo {
    identifier: string;
    stats: ReferralStats;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { toast } = useToast();
  const router = useRouter();
  const { 
      depositRequests, 
      handleDepositRequest, 
      withdrawalRequests, 
      handleWithdrawalRequest,
      allUsers,
      formatCurrency,
      loading,
      getAllReferralStats
  } = useAuth();
  
  const [allReferralStats, setAllReferralStats] = useState<ReferralInfo[]>([]);

  useEffect(() => {
    setAllReferralStats(getAllReferralStats());
  }, [getAllReferralStats]);

  const pendingDepositRequests = depositRequests.filter(req => req.status === 'pending');
  const pendingWithdrawalRequests = withdrawalRequests.filter(req => req.status === 'pending');

  useEffect(() => {
    if (sessionStorage.getItem('adminAuthenticated') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied to clipboard!",
        description: `The account number has been copied.`,
      });
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === '01792157184' && password === 'Mdesa1111') {
      setIsAuthenticated(true);
      sessionStorage.setItem('adminAuthenticated', 'true');
      toast({ title: 'Authentication Successful', description: 'Welcome, Admin!' });
    } else {
      toast({ variant: 'destructive', title: 'Authentication Failed', description: 'Incorrect username or password.' });
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('adminAuthenticated');
    router.push('/');
  };

  const getTotalReferralEarnings = (stats: ReferralStats) => {
      const earningsFromClicks = stats.clicks * REWARD_PER_CLICK;
      const earningsFromSignups = stats.signups * REWARD_PER_SIGNUP;
      return earningsFromClicks + earningsFromSignups;
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading Admin Panel...</div>;
  }

  if (!isAuthenticated) {
     return (
      <div className="flex justify-center items-center h-full">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Admin Login</CardTitle>
            <CardDescription>Enter credentials to access the dashboard.</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input 
                    id="username" 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required 
                    placeholder="Enter your username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                    id="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                    placeholder="Enter your password"
                />
              </div>
            </CardContent>
            <CardContent>
                 <Button type="submit" className="w-full">Login</Button>
            </CardContent>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage your application.</p>
        </div>
        <div className="space-x-2">
             <Button onClick={() => router.push('/')} variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to App
            </Button>
            <Button onClick={handleLogout} variant="destructive">Logout</Button>
        </div>
      </div>
      
      <Tabs defaultValue="deposits" className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-auto">
          {adminTabs.map((tab) => (
             <TabsTrigger key={tab.value} value={tab.value} className="flex flex-col gap-1 h-full py-2">
                <tab.icon className="h-5 w-5"/>
                <span className="text-xs">{tab.label}</span>
             </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="deposits">
            <Card>
                <CardHeader>
                <CardTitle>Pending Deposit Requests</CardTitle>
                <CardDescription>
                    Review and approve or reject user deposit requests.
                </CardDescription>
                </CardHeader>
                <CardContent>
                {pendingDepositRequests.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User ID</TableHead>
                                <TableHead>User Identifier</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Method</TableHead>
                                <TableHead>Trx ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingDepositRequests.map((req) => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-mono">{req.userId}</TableCell>
                                    <TableCell>{req.userIdentifier}</TableCell>
                                    <TableCell className="font-medium">{formatCurrency(req.amount)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {req.method === 'bKash' ? <BkashIcon /> : <NagadIcon />}
                                            {req.method}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-mono">{req.transactionId}</TableCell>
                                    <TableCell>{new Date(req.date).toLocaleString()}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="ghost" size="icon" className="bg-green-500/10 hover:bg-green-500/20" onClick={() => handleDepositRequest(req.id, 'approved')}>
                                            <Check className="h-4 w-4 text-green-500" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="bg-red-500/10 hover:bg-red-500/20" onClick={() => handleDepositRequest(req.id, 'rejected')}>
                                            <X className="h-4 w-4 text-red-500" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-20 text-muted-foreground">
                        <p>No pending deposit requests.</p>
                    </div>
                )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="withdrawals">
             <Card>
                <CardHeader>
                <CardTitle>Pending Withdrawal Requests</CardTitle>
                <CardDescription>
                    Review and approve or reject user withdrawal requests.
                </CardDescription>
                </CardHeader>
                <CardContent>
                {pendingWithdrawalRequests.length > 0 ? (
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User ID</TableHead>
                                <TableHead>User Identifier</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Method</TableHead>
                                <TableHead>Account No.</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingWithdrawalRequests.map((req) => (
                                <TableRow key={req.id}>
                                    <TableCell className="font-mono">{req.userId}</TableCell>
                                    <TableCell>{req.userIdentifier}</TableCell>
                                    <TableCell className="font-medium">{formatCurrency(req.amount)}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {req.method === 'bKash' ? <BkashIcon /> : <NagadIcon />}
                                            {req.method}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <span className="font-mono">{req.accountNumber}</span>
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyToClipboard(req.accountNumber)}>
                                                <Copy className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                    <TableCell>{new Date(req.date).toLocaleString()}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="ghost" size="icon" className="bg-green-500/10 hover:bg-green-500/20" onClick={() => handleWithdrawalRequest(req.id, 'approved')}>
                                            <Check className="h-4 w-4 text-green-500" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="bg-red-500/10 hover:bg-red-500/20" onClick={() => handleWithdrawalRequest(req.id, 'rejected')}>
                                            <X className="h-4 w-4 text-red-500" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                     </Table>
                ) : (
                    <div className="text-center py-20 text-muted-foreground">
                        <p>No pending withdrawal requests.</p>
                    </div>
                )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="users">
            <Card>
                <CardHeader>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>
                        View all registered users and their balances.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                {allUsers.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User ID</TableHead>
                                <TableHead>Identifier</TableHead>
                                <TableHead className="text-right">Real Balance</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allUsers.map((u) => (
                                <TableRow key={u.id}>
                                    <TableCell className="font-mono">{u.id}</TableCell>
                                    <TableCell>{u.identifier}</TableCell>
                                    <TableCell className="text-right font-medium">{formatCurrency(u.realBalance)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-20 text-muted-foreground">
                        <p>No users have signed up yet.</p>
                    </div>
                )}
                </CardContent>
            </Card>
        </TabsContent>
         <TabsContent value="referrals">
            <Card>
                <CardHeader>
                    <CardTitle>Referral Statistics</CardTitle>
                    <CardDescription>
                        Track user referral performance and earnings.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                {allReferralStats.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User Identifier</TableHead>
                                <TableHead className="text-center">Clicks</TableHead>
                                <TableHead className="text-center">Signups</TableHead>
                                <TableHead className="text-right">Total Earnings</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allReferralStats.map((refInfo) => (
                                <TableRow key={refInfo.identifier}>
                                    <TableCell className="font-medium">{refInfo.identifier}</TableCell>
                                    <TableCell className="text-center flex items-center justify-center gap-2">
                                        <MousePointerClick className="h-4 w-4 text-muted-foreground"/>
                                        {refInfo.stats.clicks}
                                    </TableCell>
                                    <TableCell className="text-center flex items-center justify-center gap-2">
                                        <Users className="h-4 w-4 text-muted-foreground"/>
                                        {refInfo.stats.signups}
                                    </TableCell>
                                    <TableCell className="text-right font-medium flex items-center justify-end gap-2">
                                        <Award className="h-4 w-4 text-green-500"/>
                                        {formatCurrency(getTotalReferralEarnings(refInfo.stats))}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-20 text-muted-foreground">
                        <p>No referral data available yet.</p>
                    </div>
                )}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
