import { ReactNode } from "react";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { MobileTabBar } from "@/components/MobileTabBar";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <main className="flex-1 px-4 md:px-8 pt-6 pb-24 md:pb-10 max-w-[1600px] w-full mx-auto">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
        </div>
      </div>
      <MobileTabBar />
    </>
  );
}
