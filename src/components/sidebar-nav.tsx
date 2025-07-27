
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "./ui/sidebar";
import {
  LayoutDashboard,
  User,
  Banknote,
  Share2,
  DollarSign,
  LandPlot,
  Briefcase,
  TrendingUp,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/deposit", label: "Deposit", icon: Banknote },
  { href: "/withdraw", label: "Withdraw", icon: LandPlot },
  { href: "/shares", label: "Shares", icon: TrendingUp },
  { href: "/investments", label: "Investments", icon: Briefcase },
  { href: "/referral", label: "Referral", icon: Share2 },
  { href: "/earnings", label: "Earnings", icon: DollarSign },
  { href: "/profile", label: "Profile", icon: User },
];

export function SidebarNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/referral') {
        return pathname.startsWith('/referral');
    }
     if (href === '/earnings') {
        return pathname.startsWith('/earnings');
    }
    if (href === '/investments') {
        return pathname.startsWith('/investments');
    }
     if (href === '/shares') {
        return pathname.startsWith('/shares');
    }
    return pathname === href;
  };

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href}>
            <SidebarMenuButton
              asChild
              isActive={isActive(item.href)}
              tooltip={item.label}
            >
              <div>
                <item.icon />
                <span>{item.label}</span>
              </div>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
