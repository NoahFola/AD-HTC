import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { PlantProvider } from "@/context/PlantContext";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MEG315: AD-HTC Simulator",
  description: "Simulation of AD-HTC Power Plant Cycle",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} antialiased bg-slate-950 text-slate-200`}
      >
        <PlantProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#334155',
                color: '#fff',
              },
            }}
          />
        </PlantProvider>
      </body>
    </html>
  );
}
