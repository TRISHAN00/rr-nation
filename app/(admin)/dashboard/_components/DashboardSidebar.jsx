"use client";

import Logo from "@/app/components/common/Logo";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Box,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  ShoppingBag,
  Tags,
  Trophy,
  Truck,
  User,
  ShieldCheck,
  UserCheck,
  X
} from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { canAccessPath } from "@/lib/admin-access";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { title: "Users", icon: User, path: "/dashboard/users" },
  {
    title: "Members",
    icon: User,
    children: [
      {
        title: "Member List",
        path: "/dashboard/members",
      },
      {
        title: "Coupons",
        path: "/dashboard/members/coupons",
      },
    ],
  },
  {
    title: "Organizer",
    icon: Box,
    children: [
      {
        title: "List",
        path: "/dashboard/organizer",
      },
    ],
  },
 
  { title: "Events", icon: Calendar, path: "/dashboard/events" },
  {
    title: "Shop",
    icon: ShoppingBag,
    children: [
      { title: "Shop Dashboard", path: "/dashboard/shop" },
      { title: "Products", path: "/dashboard/products" },
      { title: "Orders", path: "/dashboard/shop/orders" },
      { title: "Categories", path: "/dashboard/categories" },
      { title: "Brands", path: "/dashboard/brands" },
      { title: "Product Delivery Info", path: "/dashboard/delivery-options" },
      { title: "Shipping Methods (Charges)", path: "/dashboard/shop/shipping-methods" },
      { title: "Coupons", path: "/dashboard/shop/coupons" },
      { title: "Locations", path: "/dashboard/shop/locations" },
    ],
  },
  { title: "Registrations", icon: UserCheck, path: "/dashboard/registrations" },
  // Super admins only (see lib/admin-access.js).
  {
    title: "Access Control",
    icon: ShieldCheck,
    children: [
      { title: "Admins", path: "/dashboard/admins" },
      { title: "Roles & Permissions", path: "/dashboard/roles" },
      { title: "Audit Log", path: "/dashboard/audit-log" },
    ],
  },
];

// Only the items (and sub-items) this admin may open.
const visibleMenuItems = (access) =>
  menuItems
    .map((item) =>
      item.children
        ? { ...item, children: item.children.filter((c) => canAccessPath(access, c.path)) }
        : item,
    )
    .filter((item) =>
      item.children ? item.children.length > 0 : canAccessPath(access, item.path),
    );

export function DashboardSidebar({ collapsed: collapsedProp, onToggle, mobileOpen, onMobileClose }) {
  // The small-screen drawer always shows full labels.
  const collapsed = collapsedProp && !mobileOpen;
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState(null);
  const { adminAccess, accessReady } = useAuthContext() || {};
  const items = accessReady ? visibleMenuItems(adminAccess) : [];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && onMobileClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onMobileClose]);

  // Auto-open parent menu if a child path is active
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.children?.some((child) => child.path === pathname)) {
        setOpenMenu(item.title);
      }
    });
  }, [pathname]);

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
        mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
      )}
    >
      {/* Logo Section */}
      <div className="flex h-auto shrink-0 py-2 items-center justify-between border-b border-sidebar-border px-4">
        {!collapsed ? (
          <div className="flex items-center gap-2">
            <Logo/>
          </div>
        ) : (
          <Link href="/" className="mx-auto">
            <Image
              src="/rr-nation-logo.svg"
              alt="RRN"
              width={32}
              height={32}
              className="h-8 w-auto"
              priority
            />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMobileClose}
          className="lg:hidden"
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
        {items.map((item) => {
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

      {/* View Website Link */}
      <div className="shrink-0 px-3 py-3 lg:pb-12">
        <a
          href="https://runrisenation.com"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
            "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground",
            collapsed && "justify-center px-2"
          )}
        >
          <ExternalLink className="h-5 w-5 shrink-0" />
          {!collapsed && <span>View Website</span>}
        </a>
      </div>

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