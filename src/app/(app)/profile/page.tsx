
"use client";

import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();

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

  return (
    <div className="flex flex-col gap-8">
       <h1 className="text-3xl font-bold">My Profile</h1>
       <Card className="w-full max-w-lg">
        <CardHeader>
            <div className="flex items-center gap-4">
                 <Avatar className="h-16 w-16">
                    <AvatarFallback className="text-2xl">
                        {getInitials(user.identifier)}
                    </AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle className="text-2xl">{user.identifier}</CardTitle>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">Here you can view and manage your profile details.</p>
        </CardContent>
       </Card>
    </div>
  );
}
