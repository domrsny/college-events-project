import type { Metadata } from "next";
import { Schibsted_Grotesk, Martian_Mono } from "next/font/google";
import "./globals.css";
import LightRays from "@/components/LightRays";
import { getDemoModeStatus } from "@/lib/actions/demo.actions";
import Navbar from "@/components/Navbar";

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin"],
});

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "College Events",
  description: "The Hub for All Your College Events",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { isDemoMode } = await getDemoModeStatus();
  return (
    <html lang="en">
      <body
        className={`${schibstedGrotesk.variable} ${martianMono.variable} min-h-screen antialiased relative`}
      >
        <Navbar isDemo={isDemoMode} />
        <div className="fixed inset-0 z-[-1] pointer-events-none w-full h-full">
          <LightRays
              raysOrigin="top-center-offset"
              raysColor="#5dfeca"
              raysSpeed={0.5}
              lightSpread={0.9}
              rayLength={1.4}
              followMouse={true}
              mouseInfluence={0.04}
              noiseAmount={0.0}
              distortion={0.01}
              className="custom-rays"
          />
        </div>

        <main>
            {children}
        </main>
      </body>
    </html>
  );
}
