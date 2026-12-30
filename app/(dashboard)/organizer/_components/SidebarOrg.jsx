"use client";

import { useEffect, useState } from "react";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";
import { getMyOrganizerRegistration } from "@/services/organizer.service";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Trophy,
  UserCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/organizer/dashboard" },
  { title: "Events", icon: Calendar, path: "/organizer/events" },
  { title: "Registrations", icon: UserCheck, path: "/organizer/registrations" },
];

export function SidebarOrg({ collapsed: collapsedProp, onToggle, mobileOpen, onMobileClose }) {
  // The small-screen drawer always shows full labels.
  const collapsed = collapsedProp && !mobileOpen;
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState(null);
  const [org, setOrg] = useState(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && onMobileClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onMobileClose]);

  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.children?.some((child) => child.path === pathname)) {
        setOpenMenu(item.title);
      }
    });
  }, [pathname]);

  useEffect(() => {
    let active = true;
    getMyOrganizerRegistration()
      .then((res) => active && setOrg(res?.data || null))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const logo = org?.organizationLogo;
  const name = org?.organizationName || "Organizer";

  return (
    <>
    {mobileOpen && (
      <div
        className="fixed inset-0 z-40 touch-none bg-black/50 lg:hidden"
        onClick={onMobileClose}
        aria-hidden
      />
    )}
    <aside
      className={cn(
        "fixed left-0 top-0 z-50 flex h-dvh max-w-[85vw] flex-col bg-sidebar lg:visible lg:z-40 lg:translate-x-0 transition-all duration-300 border-r border-sidebar-border",
        collapsed ? "w-16" : "w-64",
        mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full",
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
        {!collapsed ? (
          <div className="flex items-center gap-2 min-w-0">
            {logo ? (
              <img src={logo} alt={name} className="h-9 w-9 rounded-lg object-contain bg-white border border-sidebar-border shrink-0" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand shrink-0">
                <Trophy className="h-5 w-5 text-white" />
              </div>
            )}
            <div className="min-w-0">
              <span className="block text-sm font-bold text-sidebar-foreground truncate">{name}</span>
              <span className="text-xs text-sidebar-muted">Organizer Dashboard</span>
            </div>
          </div>
        ) : logo ? (
          <img src={logo} alt={name} className="mx-auto h-9 w-9 rounded-lg object-contain bg-white border border-sidebar-border" />
        ) : (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-brand">
            <Trophy className="h-5 w-5 text-white" />
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMobileClose}
          className="shrink-0 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Navigation */}
      <nav
        onClick={(e) => e.target.closest("a") && onMobileClose()}
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain p-3 scrollbar-hide"
      >
        {menuItems?.map((item) => {
          const hasChildren = item.children?.length > 0;
          const isActive = pathname === item.path || (hasChildren && item.children.some(c => c.path === pathname));
          const isOpen = openMenu === item.title;

          return (
            <div key={item.title} className="w-full">
              {/* Parent Item */}
              <div
                onClick={() => {
                  if (hasChildren && !collapsed) {
                    setOpenMenu(isOpen ? null : item.title);
                  }
                }}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all group",
                  isActive && !hasChildren
                    ? "bg-brand text-white"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                  collapsed && "justify-center px-2"
                )}
              >
                {/* Wrap content in Link if no children, otherwise use a div to toggle */}
                {!hasChildren ? (
                  <Link href={item.path || "#"} className="flex items-center gap-3 w-full">
                    <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-white")} />
                    {!collapsed && <span>{item.title}</span>}
                  </Link>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-brand")} />
                      {!collapsed && <span>{item.title}</span>}
                    </div>
                    {!collapsed && (
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform text-sidebar-muted",
                          isOpen && "rotate-180"
                        )}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Submenu Rendering */}
              {hasChildren && isOpen && !collapsed && (
                <div className="ml-9 mt-1 flex flex-col gap-1 border-l border-sidebar-border pl-2">
                  {item.children.map((child) => {
                    const isChildActive = pathname === child.path;

                    return (
                      <Link
                        key={child.path}
                        href={child.path}
                        className={cn(
                          "rounded-md px-3 py-1.5 text-xs transition-all",
                          isChildActive
                            ? "bg-brand/10 text-brand font-semibold"
                            : "text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent"
                        )}
                      >
                        {child.title}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Collapse Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle}
        className="absolute hidden lg:inline-flex -right-3 top-20 h-6 w-6 rounded-full border border-sidebar-border bg-sidebar shadow-sm hover:bg-sidebar-accent"
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </Button>
    </aside>
    </>
  );
}