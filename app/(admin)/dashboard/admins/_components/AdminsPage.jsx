"use client";

import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import { useAuthContext } from "@/context/AuthContext";
import { PERMISSION_ACTIONS, PERMISSION_AREAS } from "@/lib/admin-access";
import {
  createAdmin,
  errorText,
  getAdmins,
  getPermissionCatalogue,
  getRoles,
  updateAdmin,
} from "@/services/admin/admin.access.service";
import { Loader2, Pencil, Plus, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import AdminFormDialog from "./AdminFormDialog";

const fullName = (a) => [a.firstName, a.lastName].filter(Boolean).join(" ") || a.userName || "—";
const initials = (a) =>
  ([a.firstName?.[0], a.lastName?.[0]].filter(Boolean).join("") || a.email?.[0] || "A").toUpperCase();

export default function AdminsPage() {
  const { user } = useAuthContext() || {};
  const [admins, setAdmins] = useState([]);
  const [roles, setRoles] = useState([]);
  const [catalogue, setCatalogue] = useState({ actions: PERMISSION_ACTIONS, areas: PERMISSION_AREAS });
  const [loading, setLoading] = useState(true);
  // dialog: null = closed, { admin: null } = add, { admin } = edit
  const [dialog, setDialog] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [adminList, roleList, cat] = await Promise.all([
        getAdmins(),
        getRoles(),
        getPermissionCatalogue().catch(() => null),
      ]);
      setAdmins(adminList);
      setRoles(roleList);
      if (cat?.areas?.length) setCatalogue(cat);
    } catch (err) {
      toast.error(errorText(err, "Could not load admins"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const replace = (saved) =>
    setAdmins((list) =>
      list.some((a) => a.id === saved.id) ? list.map((a) => (a.id === saved.id ? saved : a)) : [...list, saved],
    );

  const handleSubmit = async (payload) => {
    const editing = dialog?.admin;
    const saved = editing ? await updateAdmin(editing.id, payload) : await createAdmin(payload);
    if (saved?.id) replace(saved);
    else load();
    toast.success(editing ? "Admin updated" : "Admin added");
  };

  const toggleActive = async (admin) => {
    setBusyId(admin.id);
    try {
      const saved = await updateAdmin(admin.id, { isActive: !admin.isActive });
      if (saved?.id) replace(saved);
      toast.success(admin.isActive ? "Admin deactivated" : "Admin activated");
    } catch (err) {
      toast.error(errorText(err, "Could not update the admin"));
    } finally {
      setBusyId(null);
    }
  };

  const activeSupers = admins.filter((a) => a.isSuperAdmin && a.isActive).length;

  return (
    <div className="space-y-6 md:p-6 animate-in fade-in duration-500">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admins</h1>
          <p className="text-sm text-muted-foreground">
            Add admins and give them roles. What each role allows is set on the Roles &amp; Permissions page.
          </p>
        </div>
        <Button onClick={() => setDialog({ admin: null })} style={{ backgroundColor: "var(--color-brand)" }}>
          <Plus className="h-4 w-4" /> Add admin
        </Button>
      </div>

      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Admin</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                  </TableCell>
                </TableRow>
              ) : admins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    No admins yet.
                  </TableCell>
                </TableRow>
              ) : (
                admins.map((admin) => {
                  const isSelf = admin.id === user?.id;
                  // The backend refuses this too; disabling the button just explains it.
                  const lastSuper = admin.isSuperAdmin && admin.isActive && activeSupers <= 1;
                  return (
                    <TableRow key={admin.id} className={admin.isActive ? "" : "opacity-60"}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="text-xs font-semibold">{initials(admin)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {fullName(admin)}
                              {isSelf && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{admin.email || admin.phone}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-md">
                        {admin.roles?.length ? (
                          <div className="flex flex-wrap gap-1">
                            {admin.roles.map((r) =>
                              admin.isSuperAdmin && roles.find((x) => x.id === r.id)?.isSuperAdmin ? (
                                <Badge key={r.id} className="gap-1 bg-brand text-white">
                                  <ShieldCheck className="h-3 w-3" /> {r.name}
                                </Badge>
                              ) : (
                                <Badge key={r.id} variant="secondary" className="font-normal">{r.name}</Badge>
                              ),
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">No roles</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={admin.isActive ? "outline" : "secondary"}>
                          {admin.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => setDialog({ admin })}>
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                          {!isSelf && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={busyId === admin.id || lastSuper}
                              title={lastSuper ? "There must always be one active Super Admin" : undefined}
                              onClick={() => toggleActive(admin)}
                            >
                              {busyId === admin.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : admin.isActive ? (
                                "Deactivate"
                              ) : (
                                "Activate"
                              )}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {dialog && (
        <AdminFormDialog
          key={dialog.admin?.id ?? "new"}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          admin={dialog.admin}
          isSelf={dialog.admin?.id === user?.id}
          roles={roles}
          catalogue={catalogue}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
