
"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Header } from "@/components/header";
import { Icons } from "@/components/icons";
import { SidebarNav } from "@/components/sidebar-nav";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toaster";
import Link from "next/link";
import { Home, PlusCircle, TrendingUp, User } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const bottomNavItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/deposit", label: "Deposit", icon: PlusCircle },
    { href: "/shares", label: "Shares", icon: TrendingUp },
    { href: "/profile", label: "Profile", icon: User },
]


function BottomNavBar() {
    const pathname = usePathname();
    const isActive = (href: string) => {
        if (href === '/shares') {
            return pathname.startsWith('/shares');
        }
        const hashIndex = href.indexOf('/#');
        if (hashIndex !== -1) {
            const baseHref = href.substring(0, hashIndex);
            const elementId = href.substring(hashIndex + 1);
            return (pathname === baseHref || (baseHref === '/' && pathname === '/'))
        }
        return pathname === href;
    };


    return (
        <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background border-t md:hidden">
            <div className="grid h-full max-w-lg grid-cols-4 mx-auto font-medium">
                {bottomNavItems.map(item => (
                    <Link key={item.label} href={item.href} className={cn("inline-flex flex-col items-center justify-center px-5 hover:bg-accent group", isActive(item.href) ? "text-primary" : "text-muted-foreground")}>
                        <item.icon className="w-5 h-5 mb-1" />
                        <span className="text-xs">{item.label}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);
  
  if (pathname === '/admin') {
     return (
       <div className="flex-1 p-4 md:p-6 lg:p-8">
            {children}
            <Toaster />
       </div>
     );
  }


  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="text-lg font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="inset" className="hidden md:block">
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <Icons.logo className="size-8" />
            <span className="text-lg font-semibold">App</span>
            <SidebarTrigger className="ml-auto" />
          </div>
        </SidebarHeader>
        <SidebarContent className="p-2">
          <SidebarNav />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 md:p-6 lg:p-8 mb-16 md:mb-0">{children}</main>
        <BottomNavBar />
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}

    