import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "../globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/theme/theme-provider";

const dmSans = DM_Sans({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DrGodly Identity",
  icons: {
    icon: "/drgodly-favicon.jpeg",
  },
};

/**
 * Root layout for the `/device/*` routes, which live outside `[locale]`.
 * Next.js 16.5+ requires every page to sit under a root layout.
 */
export default function DeviceRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${dmSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
