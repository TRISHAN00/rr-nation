"use client";

import { Button } from "@/app/components/ui/button";
import { useAuthContext } from "@/context/AuthContext";
import { canAccessPath, firstAllowedPath } from "@/lib/admin-access";
import { Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// Shows a dashboard page only if the signed-in admin may open it (see
// pathRequirement in lib/admin-access.js). The backend refuses the page's
// API calls anyway; this avoids a page full of errors.
export function AdminAccessGate({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminAccess, accessReady } = useAuthContext() || {};

  const allowed = accessReady && canAccessPath(adminAccess, pathname);
  const fallback = accessReady ? firstAllowedPath(adminAccess) : null;

  // The overview is the default landing page after sign-in: an admin who
  // can't see it goes straight to the first page they can open instead.
  const redirectHome = accessReady && !allowed && pathname === "/dashboard";

  useEffect(() => {
    if (redirectHome) router.replace(fallback);
  }, [redirectHome, fallback, router]);

  if (!accessReady || redirectHome) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-semibold">You don&apos;t have access to this page</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your roles don&apos;t include it. Ask a super admin if you need access.
          </p>
          <Button asChild className="mt-6" style={{ backgroundColor: "var(--color-brand)" }}>
            <Link href={fallback}>Go to an allowed page</Link>
          </Button>
        </div>
      </div>
    );
  }

  return children;
}
