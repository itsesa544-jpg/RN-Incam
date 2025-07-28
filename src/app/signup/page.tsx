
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

const REFERRER_REWARD_PENDING_KEY = "app_referrer_reward_pending";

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
      // For simplicity, we just store a flag that a reward is pending.
      // In a real app, you'd associate this with the referrer's ID.
      // We'll credit a "click" reward.
      console.log(`User arrived with referral code: ${refCode}. Queueing click reward.`);
      localStorage.setItem(REFERRER_REWARD_PENDING_KEY, '1');
    }
  }, [searchParams]);


  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier && password) {
      // For this prototype, signup immediately logs the user in.
      login({ identifier });

      const refCode = searchParams.get('ref');
      if (refCode) {
        console.log(`User signed up with referral code: ${refCode}. Queueing signup reward for referrer.`);
        // Add signup reward to any pending click reward
        const currentReward = parseFloat(localStorage.getItem(REFERRER_REWARD_PENDING_KEY) || '0');
        const signupReward = 5;
        const newTotalReward = currentReward + signupReward;
        localStorage.setItem(REFERRER_REWARD_PENDING_KEY, String(newTotalReward));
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
                placeholder="Enter your email or phone"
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
                placeholder="Create a password"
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

    