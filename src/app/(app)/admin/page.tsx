
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { generateAdminNotice } from '@/ai/flows/generate-admin-notice';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

const ADMIN_NOTICE_KEY = "app_admin_notice";

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would be a secure authentication process.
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
        
        // Save the notice to localStorage to be displayed to users
        localStorage.setItem(ADMIN_NOTICE_KEY, noticeText);
        
        toast({ title: 'Notice Generated & Published!', description: 'The new notice will be visible to all users.' });

    } catch (error) {
        console.error("Error generating notice:", error);
        toast({ variant: 'destructive', title: 'Generation Failed', description: 'Could not generate the notice.' });
    } finally {
        setIsLoading(false);
    }
  }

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
      <h1 className="text-3xl font-bold">Admin Panel</h1>
      
      <Card>
        <CardHeader>
            <CardTitle>Generate User Notice</CardTitle>
            <CardDescription>
                Create a notice that will be displayed to all users on their dashboard.
                Use the AI to generate a well-written notice in Bengali.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="topic">Notice Topic</Label>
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

      <Alert>
        <Terminal className="h-4 w-4" />
        <AlertTitle>How it works</AlertTitle>
        <AlertDescription>
          When you publish a notice, it gets saved to the browser's localStorage. 
          When a user visits their home page, the app checks for this notice and displays it.
          In a real-world application, this would be handled by a backend server and database for persistence.
        </AlertDescription>
      </Alert>
    </div>
  );
}
