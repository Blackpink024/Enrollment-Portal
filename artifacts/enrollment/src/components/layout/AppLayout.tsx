import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 p-6 bg-background overflow-auto">
          {children}
        </main>
        <footer className="px-6 py-3 bg-background border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>v1.0.0 Build 1</span>
          <span>Enrollment System © 2026 All Rights Reserved</span>
        </footer>
      </div>
    </div>
  );
}
