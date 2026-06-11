import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { CommandPaletteProvider } from "@/components/command-palette";
import { Sidebar, MobileNav } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { Chatbot } from "@/components/chatbot";

export const metadata: Metadata = {
  title: "FounderOS — Personal Operating System",
  description:
    "Track actions, not feelings. A founder's operating system for momentum.",
};

export const viewport: Viewport = {
  themeColor: "#08080A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">
        <StoreProvider>
          <CommandPaletteProvider>
            <div className="flex min-h-screen">
              <Sidebar />
              <div className="flex min-w-0 flex-1 flex-col">
                <TopBar />
                <main className="flex-1 px-4 pb-24 pt-6 sm:px-8 lg:px-12 lg:pb-12">
                  <div className="mx-auto w-full max-w-6xl">{children}</div>
                </main>
              </div>
            </div>
            <MobileNav />
            <Chatbot />
          </CommandPaletteProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
