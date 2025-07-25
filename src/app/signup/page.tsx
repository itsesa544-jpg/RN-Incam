
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth-context";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

export default function SignupPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const { user, login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);
  
  useEffect(() => {
    const refCode = searchParams.get('ref');
    if (refCode) {
        // In a real app, you would have a backend to validate this ref code
        // and credit the referrer. For now, we'll just simulate the click reward.
        // We can't credit the signup reward until the user actually signs up.
        console.log(`User arrived with referral code: ${refCode}. Simulating click reward for referrer.`);
        
        // This is tricky. We can't easily credit the original user without a backend.
        // This is a placeholder for where that logic would go.
        // For the prototype, we can't implement this part fully on the client.
        // Let's pretend the click was registered.
    }
  }, [searchParams]);


  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier && password) {
      // For this prototype, signup immediately logs the user in.
      login({ identifier });

      const refCode = searchParams.get('ref');
      if (refCode) {
          console.log(`User signed up with referral code: ${refCode}. Rewarding referrer.`);
          // This is also where a backend call would happen to credit the referrer.
          // Since we can't, we'll just log it.
      }
      router.push("/");
    } else {
      alert("Please enter email/phone and password.");
    }
  };
  
  if (user) {
    return null; // or a loading indicator
  }

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Sign Up</CardTitle>
          <CardDescription>
            Enter your information to create an account.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSignup}>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="identifier">Email or Phone</Label>
              <Input
                id="identifier"
                type="text"
                placeholder="m@example.com / 01..."
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button className="w-full" type="submit">
              Create account
            </Button>
             <div className="mt-4 text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="underline">
                Sign in
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
