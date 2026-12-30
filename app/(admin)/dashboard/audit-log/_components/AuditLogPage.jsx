"use client";

import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import { PERMISSION_ACTIONS, PERMISSION_AREAS } from "@/lib/admin-access";
import { errorText, getAuditLogs } from "@/services/admin/admin.access.service";
import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const PAGE_SIZE = 20;

const ACTION_LABEL = {
  "system.setup": "Access control set up",
  "role.create": "Role created",
  "role.update": "Role changed",
  "role.delete": "Role deleted",
  "admin.create": "Admin added",
  "admin.update": "Admin changed",
};

const AREA_LABEL = Object.fromEntries(PERMISSION_AREAS.map((a) => [a.key, a.label]));
const VERB_LABEL = Object.fromEntries(PERMISSION_ACTIONS.map((a) => [a.key, a.label]));
const permLabel = (key) => {
  const [area, action] = key.split(".");
  return `${VERB_LABEL[action] || action} ${AREA_LABEL[area] || area}`;
};

const when = (iso) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

const fieldName = { firstName: "First name", lastName: "Last name", isActive: "Active", name: "Name", description: "Description" };
const show = (v) => (v === true ? "yes" : v === false ? "no" : v ?? "—");

/** Human-readable lines for a log entry's changes. */
const describe = (entry) => {
  const c = entry.changes || {};
  const lines = [];
  if (entry.action === "system.setup") {
    lines.push(`${c.superAdmins ?? 0} existing admin(s) made Super Admin`);
    if (c.starterRoles?.length) lines.push(`Starter roles: ${c.starterRoles.join(", ")}`);
    return lines;
  }
  for (const [key, value] of Object.entries(c)) {
    if (key === "password") lines.push("Password changed");
    else if (key === "roles" && Array.isArray(value)) lines.push(`Roles: ${value.join(", ") || "none"}`);
    else if (key === "roles") {
      if (value.added?.length) lines.push(`Roles added: ${value.added.join(", ")}`);
      if (value.removed?.length) lines.push(`Roles removed: ${value.removed.join(", ")}`);
    } else if (key === "permissions" && Array.isArray(value)) {
      lines.push(`Permissions (${value.length}): ${value.map(permLabel).join(", ") || "none"}`);
    } else if (key === "permissions") {
      if (value.added?.length) lines.push(`Added: ${value.added.map(permLabel).join(", ")}`);
      if (value.removed?.length) lines.push(`Removed: ${value.removed.map(permLabel).join(", ")}`);
    } else if (value && typeof value === "object" && "from" in value) {
      lines.push(`${fieldName[key] || key}: ${show(value.from)} → ${show(value.to)}`);
    }
  }
  return lines;
};

export default function AuditLogPage() {
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [type, setType] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAuditLogs({
        page,
        limit: PAGE_SIZE,
        ...(type !== "all" ? { targetType: type } : {}),
      });
      setData(res || { items: [], total: 0, totalPages: 1 });
    } catch (err) {
      toast.error(errorText(err, "Could not load the audit log"));
    } finally {
      setLoading(false);
    }
  }, [page, type]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6 md:p-6 animate-in fade-in duration-500">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Audit Log</h1>
          <p className="text-sm text-muted-foreground">
            Every change to admins and roles: who made it, when, and what changed.
          </p>
        </div>
        <Select
          value={type}
          onValueChange={(v) => {
            setType(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All changes</SelectItem>
            <SelectItem value="admin">Admin changes</SelectItem>
            <SelectItem value="role">Role changes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-44">When</TableHead>
                <TableHead className="w-40">By</TableHead>
                <TableHead className="w-40">Change</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                  </TableCell>
                </TableRow>
              ) : data.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    Nothing recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                data.items.map((entry) => (
                  <TableRow key={entry.id} className="align-top">
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{when(entry.createdAt)}</TableCell>
                    <TableCell className="text-sm">{entry.actorName || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal">
                        {ACTION_LABEL[entry.action] || entry.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <p className="font-medium">{entry.targetName}</p>
                      <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                        {describe(entry).map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {data.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
          <span className="text-muted-foreground">
            Page {page} of {data.totalPages} · {data.total} entries
          </span>
          <Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
