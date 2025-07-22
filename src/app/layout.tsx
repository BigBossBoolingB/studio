
import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { BiconomyProvider } from "@/hooks/useBiconomy";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  title: "CritterCraft Companion",
  description: "Manage your digital pets with AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} dark`}>
      <body className="font-sans">
        <BiconomyProvider>
          {children}
          <Toaster />
        </BiconomyProvider>
      </body>
    </html>
  );
}
