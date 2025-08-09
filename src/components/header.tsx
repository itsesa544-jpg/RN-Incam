
"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "./ui/button";
import { UserCircle, LogOut, Sun, Moon, Languages, Shield } from "lucide-react";
import { SidebarTrigger } from "./ui/sidebar";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { User } from "lucide-react";


export function Header() {
  const { user, userData, logout, avatarUrl, toggleCurrency } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState("dark");

  const isAdmin = user?.uid === process.env.NEXT_PUBLIC_FIREBASE_ADMIN_UID;

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme") || "dark";
    if (storedTheme) {
      setTheme(storedTheme);
      document.documentElement.className = storedTheme;
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.className = newTheme;
    localStorage.setItem("theme", newTheme);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

   const getInitials = (fullName: string | undefined) => {
    if (!fullName) return <User className="h-5 w-5" />;
    return fullName.charAt(0).toUpperCase();
  };

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <div className="md:hidden">
            <SidebarTrigger />
        </div>
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex items-center gap-4 md:gap-2 lg:gap-4">
            
            <Button variant="outline" size="icon" onClick={toggleCurrency}>
                <Languages className="h-[1.2rem] w-[1.2rem]" />
                <span className="sr-only">Toggle Currency</span>
            </Button>
            
            {isAdmin && (
               <Link href="/admin">
                <Button variant="outline" size="icon">
                    <Shield className="h-[1.2rem] w-[1.2rem]" />
                    <span className="sr-only">Admin Panel</span>
                </Button>
               </Link>
            )}

            <Button variant="outline" size="icon" onClick={toggleTheme}>
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle Theme</span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8">
                      <AvatarImage src={avatarUrl ?? undefined} alt="User avatar" />
                      <AvatarFallback>
                          {getInitials(userData?.fullName)}
                      </AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  {userData?.fullName || "My Account"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <Link href="/profile" passHref>
                  <DropdownMenuItem>
                      <UserCircle className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
    </>
  );
}

    