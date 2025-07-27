
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { generateAdminNotice } from '@/ai/flows/generate-admin-notice';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Settings, Banknote, Gift, Power } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/context/auth-context';

const ADMIN_NOTICE_KEY = "app_admin_notice";
const APP_CONFIG_KEY = "app_config";

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { appConfig, reloadConfig } = useAuth();

  const [localConfig, setLocalConfig] = useState(appConfig);

  useEffect(() => {
    setLocalConfig(appConfig);
  }, [appConfig]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      setIsAuthenticated(true);
      toast({ title: 'Authentication Successful', description: 'Welcome, Admin!' });
    } else {
      toast({ variant: 'destructive', title: 'Authentication Failed', description: 'Incorrect password.' });
    }
  };
  
  const handleGenerateNotice = async () => {
    if (!topic) {
        toast({ variant: 'destructive', title: 'Topic Required', description: 'Please enter a topic for the notice.' });
        return;
    }
    setIsLoading(true);
    try {
        const result = await generateAdminNotice({ topic });
        const noticeText = result.notice;
        
        localStorage.setItem(ADMIN_NOTICE_KEY, noticeText);
        
        toast({ title: 'Notice Generated & Published!', description: 'The new notice will be visible to all users.' });

    } catch (error) {
        console.error("Error generating notice:", error);
        toast({ variant: 'destructive', title: 'Generation Failed', description: 'Could not generate the notice.' });
    } finally {
        setIsLoading(false);
    }
  };

  const handleConfigChange = (category: string, key: string, value: any) => {
    setLocalConfig(prevConfig => {
      const newConfig = { ...prevConfig };
      (newConfig as any)[category][key] = value;
      return newConfig;
    });
  };
  
  const handleSwitchChange = (key: string, value: boolean) => {
      setLocalConfig(prevConfig => ({
          ...prevConfig,
          [key]: value,
      }));
  };

  const handleSaveConfig = () => {
      try {
          localStorage.setItem(APP_CONFIG_KEY, JSON.stringify(localConfig));
          reloadConfig(); // This will trigger context update across the app
          toast({ title: 'Settings Saved!', description: 'The new configuration has been applied.' });
      } catch (error) {
          console.error("Error saving config:", error);
          toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not save the new settings.' });
      }
  };


  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center h-full">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Admin Login</CardTitle>
            <CardDescription>Enter the password to access the admin panel.</CardDescription>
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

  return (
    <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Admin Control Panel</h1>
            <Button onClick={handleSaveConfig}><Settings className="mr-2 h-4 w-4"/> Save All Settings</Button>
        </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Generate User Notice</CardTitle>
            <CardDescription>
                Create a notice that will be displayed to all users on their dashboard.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="topic">Notice Topic (in English)</Label>
                <Input 
                    id="topic"
                    placeholder="e.g., Scheduled maintenance, New bonus offer"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                />
            </div>
             <Button onClick={handleGenerateNotice} disabled={isLoading}>
                {isLoading ? 'Generating...' : 'Generate & Publish Notice'}
            </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center"><Banknote className="mr-2 h-5 w-5"/>Payment Settings</CardTitle>
            <CardDescription>Manage the payment numbers for deposits.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="bkash-number">bKash Number</Label>
                <Input id="bkash-number" value={localConfig.paymentNumbers.bKash} onChange={(e) => handleConfigChange('paymentNumbers', 'bKash', e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="nagad-number">Nagad Number</Label>
                <Input id="nagad-number" value={localConfig.paymentNumbers.Nagad} onChange={(e) => handleConfigChange('paymentNumbers', 'Nagad', e.target.value)} />
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center"><Gift className="mr-2 h-5 w-5"/>Referral Bonus Settings</CardTitle>
            <CardDescription>Set the reward amounts for user referrals.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="click-bonus">Bonus per Click (৳)</Label>
                <Input id="click-bonus" type="number" value={localConfig.referralBonus.click} onChange={(e) => handleConfigChange('referralBonus', 'click', parseFloat(e.target.value) || 0)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="signup-bonus">Bonus per Signup (৳)</Label>
                <Input id="signup-bonus" type="number" value={localConfig.referralBonus.signup} onChange={(e) => handleConfigChange('referralBonus', 'signup', parseFloat(e.target.value) || 0)} />
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center"><Power className="mr-2 h-5 w-5"/>Feature Management</CardTitle>
            <CardDescription>Enable or disable app features globally.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="flex items-center space-x-4 rounded-md border p-4">
                <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">Enable Withdrawals</p>
                    <p className="text-sm text-muted-foreground">
                        Turn this off to temporarily disable all user withdrawal requests.
                    </p>
                </div>
                <Switch
                    checked={localConfig.withdrawalsEnabled}
                    onCheckedChange={(value) => handleSwitchChange('withdrawalsEnabled', value)}
                />
            </div>
        </CardContent>
      </Card>

    </div>
  );
}
