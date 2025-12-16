import PublicSidebar from "./PublicSidebar";
import PublicNavigation from "./PublicNavigation";
import { ReactNode } from "react";

interface PublicLayoutProps {
  children: ReactNode;
}

const PublicLayout = ({ children }: PublicLayoutProps) => {
  return (
    <div className="flex min-h-screen bg-background">
      <PublicSidebar />
      <div className="flex-1 flex flex-col">
        <PublicNavigation />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default PublicLayout;
