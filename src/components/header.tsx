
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
import { UserCircle, LogOut, Sun, Moon, Languages } from "lucide-react";
import { SidebarTrigger, useSidebar } from "./ui/sidebar";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useToast } from "@/hooks/use-toast";


export function Header({ children }: { children?: React.ReactNode }) {
  const { isMobile } = useSidebar();
  const { user, logout, avatarUrl, toggleCurrency } = useAuth();
  const router = useRouter();
  const [theme, setTheme] = useState("dark");
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { toast } = useToast();

  const isAdminUser = user?.identifier === '01792157184';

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
  
  const handleIconClick = () => {
    if (isAdminUser) {
        setAdminLoginOpen(true);
    } else {
        toggleTheme();
    }
  }

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === '01792157184' && password === 'Mdesa1111') {
      sessionStorage.setItem('adminAuthenticated', 'true');
      toast({ title: 'Login Successful', description: 'Redirecting to admin dashboard...' });
      setAdminLoginOpen(false);
      router.push('/admin');
    } else {
      toast({ variant: 'destructive', title: 'Login Failed', description: 'Incorrect username or password.' });
    }
  };
  
  const handleDialogClose = (isOpen: boolean) => {
    if (!isOpen) {
       setAdminLoginOpen(false);
       setUsername('');
       setPassword('');
    } else {
      setAdminLoginOpen(true);
    }
  }

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

   const getInitials = (identifier: string) => {
    if (identifier) {
      return identifier.charAt(0).toUpperCase();
    }
    return <User className="h-5 w-5" />;
  };

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        {!isMobile && <SidebarTrigger />}
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex items-center gap-4 md:gap-2 lg:gap-4">
            
            <Button variant="outline" size="icon" onClick={toggleCurrency}>
                <Languages className="h-[1.2rem] w-[1.2rem]" />
                <span className="sr-only">Toggle Currency</span>
            </Button>
            
            <Button variant="outline" size="icon" onClick={handleIconClick}>
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle Theme / Admin Login</span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8">
                      <AvatarImage src={avatarUrl ?? undefined} alt="User avatar" />
                      <AvatarFallback>
                          {user ? getInitials(user.identifier) : <UserCircle />}
                      </AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  {user ? user.identifier : "My Account"}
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
      
      {isAdminUser && (
        <Dialog open={adminLoginOpen} onOpenChange={handleDialogClose}>
            <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Admin Login</DialogTitle>
                <DialogDescription>
                Enter credentials to access the dashboard.
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdminLogin}>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="username-admin" className="text-right">
                    Username
                    </Label>
                    <Input
                    id="username-admin"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="col-span-3"
                    placeholder="01792157184"
                    autoComplete="username"
                    />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="password-admin" className="text-right">
                    Password
                    </Label>
                    <Input
                    id="password-admin"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="col-span-3"
                    autoComplete="current-password"
                    />
                </div>
                </div>
                <DialogFooter>
                <Button type="submit">Login</Button>
                </DialogFooter>
            </form>
            </DialogContent>
        </Dialog>
      )}
    </>
  );
}

    