"use client";
import { AuthProvider } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Toaster } from "@/app/components/ui/sonner";
import { AdminAccessGate } from "./_components/AdminAccessGate";
import { DashboardHeader } from "./_components/DashboardHeader";
import { DashboardSidebar } from "./_components/DashboardSidebar";
import { CouponProvider } from "./context/CouponContext";
import EventProvider from "./context/EventContext";
import MemberProvider from "./context/MemberContext";
import { ThemeProvider } from "./context/ThemeContext";

const DashboardLayout = ({ children }) => {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [roleChecked, setRoleChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const role = (localStorage.getItem("userRole") || "").toLowerCase();
    const token = localStorage.getItem("authToken");
    if (!token || role !== "admin") {
      router.replace(token ? "/profile" : "/admin/login");
      return;
    }
    setIsAdmin(true);
    setRoleChecked(true);
  }, [router]);

  if (!roleChecked || !isAdmin) {
    return null;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <EventProvider>
          <MemberProvider>
            <CouponProvider>
              <div className="min-h-screen bg-background">
                <DashboardSidebar
                  collapsed={sidebarCollapsed}
                  onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                />
                <div
                  className={cn(
                    "flex flex-col transition-all duration-300",
                    sidebarCollapsed ? "ml-16" : "ml-64",
                  )}
                >
                  <DashboardHeader />
                  <main className="flex-1 p-6">
                    <AdminAccessGate>{children}</AdminAccessGate>
                  </main>
                </div>
              </div>
              <Toaster position="top-right" richColors />
            </CouponProvider>
          </MemberProvider>
        </EventProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};
export default DashboardLayout;
