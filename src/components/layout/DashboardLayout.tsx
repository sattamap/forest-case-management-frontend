
import type { ReactNode } from "react";

import { useAuth } from "../../hooks/useAuth";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";

interface DashboardLayoutProps {
  children: ReactNode;
}

function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-slate-100">

      <Sidebar role={user.role} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader />

        <main className="flex-1 p-5 sm:p-8">
          {children}
        </main>
      </div>

    </div>
  );
}

export default DashboardLayout;
