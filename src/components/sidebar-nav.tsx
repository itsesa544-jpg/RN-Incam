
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
  MessageSquare,
  Link as LinkIcon
} from "lucide-react";
import { useAuth } from "@/context/auth-context";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/deposit", label: "Deposit", icon: Banknote },
  { href: "/withdraw", label: "Withdraw", icon: LandPlot },
  { href: "/shares", label: "Shares", icon: TrendingUp },
  { href: "/investments", label: "Investments", icon: Briefcase },
  { href: "/earnings", label: "Earnings", icon: DollarSign },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/referral", label: "Referral", icon: Share2 },
  { href: "/profile", label: "Profile", icon: User },
];

const adminNavItems = [
    { href: "/admin", label: "Admin", icon: LinkIcon },
]

export function SidebarNav() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  const isActive = (href: string) => {
    // Exact match for home page
    if (href === "/") {
        return pathname === href;
    }
    // For other paths, check if the path starts with the href
    return pathname.startsWith(href);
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
      {isAdmin && adminNavItems.map((item) => (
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
