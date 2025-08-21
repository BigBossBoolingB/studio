
import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Sidebar, SidebarProvider, SidebarInset, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { Bot, Home, PlusCircle, ShoppingCart, Vote } from "lucide-react";
import Link from "next/link";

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
                <Bot size={28} className="text-primary"/>
                <h2 className="text-2xl font-bold tracking-tighter">CritterForge</h2>
              </div>
              
              <SidebarMenu className="flex-grow">
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/">
                      <Home />
                      Home
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/pet/1">
                      <Bot />
                      Sparky's Profile
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/pet/create">
                      <PlusCircle />
                      Create Pet
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/shop/item-shop">
                      <ShoppingCart />
                      Item Shop
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/governance">
                      <Vote />
                      Governance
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
