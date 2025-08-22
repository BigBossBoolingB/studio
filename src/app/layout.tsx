
import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Sidebar, SidebarProvider, SidebarInset, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import Link from "next/link";
import { HomeIcon } from "@/components/icons/HomeIcon";
import { PetIcon } from "@/components/icons/PetIcon";
import { CreatePetIcon } from "@/components/icons/CreatePetIcon";
import { ItemShopIcon } from "@/components/icons/ItemShopIcon";
import { GovernanceIcon } from "@/components/icons/GovernanceIcon";
import { JobsIcon } from "../components/icons/JobsIcon";
import { Banknote } from "lucide-react";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  title: "CritterForge Companion",
  description: "Manage your digital pets with AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} dark`}>
      <body className="font-sans bg-grid">
        <SidebarProvider>
          <Sidebar>
            <div className="p-4 flex flex-col h-full">
              <div className="p-2 mb-4 flex items-center gap-2">
                <PetIcon className="h-7 w-7 text-primary" />
                <h2 className="text-2xl font-bold tracking-tighter">CritterForge</h2>
              </div>
              
              <SidebarMenu className="flex-grow">
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/">
                      <HomeIcon />
                      Home
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/pet/1">
                      <PetIcon />
                      Sparky's Profile
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/pet/create">
                      <CreatePetIcon />
                      Create Pet
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/shop/item-shop">
                      <ItemShopIcon />
                      Item Shop
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/shop">
                      <JobsIcon />
                      My Shop
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/governance">
                      <GovernanceIcon />
                      Governance
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/defi">
                      <Banknote />
                      DeFi Hub
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </div>
          </Sidebar>
          <SidebarInset>
             <header className="p-4 border-b flex items-center gap-4 sticky top-0 bg-background/80 backdrop-blur-sm z-10 md:hidden">
                <SidebarTrigger />
                <h2 className="text-xl font-bold tracking-tighter">CritterForge</h2>
             </header>
            {children}
            <Toaster />
          </SidebarInset>
        </SidebarProvider>
      </body>
    </html>
  );
}
