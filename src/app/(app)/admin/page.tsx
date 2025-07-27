
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-context';
import { Users, Briefcase, Banknote, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


// Mock activity data for the dashboard
// In a real app, this would come from a backend that tracks all user activity.
// For this prototype, we'll simulate it based on the current user's localStorage.
const generateMockActivity = (investments: any[], balance: number) => {
    const activities = [];
    if (investments.length > 0) {
        const lastInvestment = investments[investments.length - 1];
        activities.push({
            type: 'Investment',
            description: `Invested ৳${lastInvestment.amount.toFixed(2)} in ${lastInvestment.assetName}`,
            time: '5m ago'
        });
    }
     activities.push({
        type: 'Deposit',
        description: `User deposited ৳500.00`,
        time: '1h ago'
    });
     activities.push({
        type: 'Withdrawal',
        description: `User withdrew ৳200.00`,
        time: '3h ago'
    });
     activities.push({
        type: 'Signup',
        description: `A new user joined the platform.`,
        time: '5h ago'
    });
    return activities;
}


export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { toast } = useToast();
  const { investments, balance } = useAuth(); // Using these to generate some dynamic-looking data

  const [activity, setActivity] = useState<any[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      setActivity(generateMockActivity(investments, balance));
    }
  }, [isAuthenticated, investments, balance]);


  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '01792157184') {
      setIsAuthenticated(true);
      toast({ title: 'Authentication Successful', description: 'Welcome, Admin!' });
    } else {
      toast({ variant: 'destructive', title: 'Authentication Failed', description: 'Incorrect password.' });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center h-full">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Secret Dashboard</CardTitle>
            <CardDescription>Enter the password to access the admin dashboard.</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                    id="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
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

  // Mock numbers for the stats cards
  const totalUsers = 134;
  const totalDeposits = 56;
  const activeInvestments = investments.length + 25; // Base on current user's investments + mock data

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">+5 since yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDeposits}</div>
            <p className="text-xs text-muted-foreground">+12 since last hour</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Investments</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeInvestments}</div>
            <p className="text-xs text-muted-foreground">Across all users</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Activity />
                Recent Activity
            </CardTitle>
            <CardDescription>
                A live feed of recent events across the platform.
            </CardDescription>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activity.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <span className={`font-semibold ${
                        item.type === 'Deposit' ? 'text-green-500' :
                        item.type === 'Withdrawal' ? 'text-red-500' :
                        item.type === 'Investment' ? 'text-blue-500' : ''
                    }`}>
                        {item.type}
                    </span>
                  </TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{item.time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

    </div>
  );
}
