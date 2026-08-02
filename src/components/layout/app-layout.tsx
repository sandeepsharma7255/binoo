import React from "react";
import { Sidebar } from "./sidebar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      <main className="flex-1 md:ml-64 w-full h-screen overflow-y-auto overflow-x-hidden">
        <div className="container mx-auto p-4 md:p-8 space-y-6 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}
