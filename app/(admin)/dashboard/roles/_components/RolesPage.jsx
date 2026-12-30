"use client";

import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import { PERMISSION_ACTIONS, PERMISSION_AREAS } from "@/lib/admin-access";
import {
  createRole,
  deleteRole,
  errorText,
  getPermissionCatalogue,
  getRoles,
  updateRole,
} from "@/services/admin/admin.access.service";
import { Copy, Eye, Loader2, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import RoleFormDialog from "./RoleFormDialog";

const LOCAL_CATALOGUE = { actions: PERMISSION_ACTIONS, areas: PERMISSION_AREAS };

const summary = (role, catalogue) => {
  if (role.isSuperAdmin) return "All permissions";
  const n = role.permissions?.length || 0;
  if (!n) return "No permissions";
  const areas = new Set(role.permissions.map((k) => k.split(".")[0])).size;
  const total = catalogue.areas.reduce((s, a) => s + a.actions.length, 0);
  return `${n} of ${total} permissions · ${areas} area${areas === 1 ? "" : "s"}`;
};

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [catalogue, setCatalogue] = useState(LOCAL_CATALOGUE);
  const [loading, setLoading] = useState(true);
  // dialog: null | { mode: "create" | "edit" | "view", role }
  const [dialog, setDialog] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [list, cat] = await Promise.all([getRoles(), getPermissionCatalogue().catch(() => null)]);
      setRoles(list);
      if (cat?.areas?.length) setCatalogue(cat);
    } catch (err) {
      toast.error(errorText(err, "Could not load roles"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (payload) => {
    if (dialog.mode === "edit") {
      await updateRole(dialog.role.id, payload);
      toast.success("Role updated");
    } else {
      await createRole(payload);
      toast.success("Role created");
    }
    load();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteRole(confirmDelete.id);
      toast.success("Role deleted");
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(errorText(err, "Could not delete the role"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 md:p-6 animate-in fade-in duration-500">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Roles &amp; Permissions</h1>
          <p className="text-sm text-muted-foreground">
            A role is a named set of permissions. Give admins roles on the Admins page.
          </p>
        </div>
        <Button onClick={() => setDialog({ mode: "create", role: null })} style={{ backgroundColor: "var(--color-brand)" }}>
          <Plus className="h-4 w-4" /> Create role
        </Button>
      </div>

      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead className="w-24 text-center">Admins</TableHead>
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
              ) : roles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    No roles yet.
                  </TableCell>
                </TableRow>
              ) : (
                roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="max-w-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{role.name}</span>
                        {role.isSystem && (
                          <Badge variant="outline" className="gap-1 font-normal">
                            <Lock className="h-3 w-3" /> Built-in
                          </Badge>
                        )}
                      </div>
                      {role.description && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{role.description}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{summary(role, catalogue)}</TableCell>
                    <TableCell className="text-center">{role.adminCount}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {role.isSystem ? (
                          <Button variant="outline" size="sm" onClick={() => setDialog({ mode: "view", role })}>
                            <Eye className="h-3.5 w-3.5" /> View
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => setDialog({ mode: "edit", role })}>
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          title="Create a new role starting from this one"
                          onClick={() =>
                            setDialog({
                              mode: "create",
                              role: { ...role, id: undefined, name: `Copy of ${role.name}` },
                            })
                          }
                        >
                          <Copy className="h-3.5 w-3.5" /> Duplicate
                        </Button>
                        {!role.isSystem && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={role.adminCount > 0}
                            title={role.adminCount > 0 ? "Remove this role from its admins first" : undefined}
                            onClick={() => setConfirmDelete(role)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {dialog && (
        <RoleFormDialog
          key={`${dialog.mode}-${dialog.role?.id ?? dialog.role?.name ?? "new"}`}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          mode={dialog.mode}
          role={dialog.role}
          catalogue={catalogue}
          onSubmit={handleSubmit}
        />
      )}

      <Dialog open={Boolean(confirmDelete)} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete role?</DialogTitle>
            <DialogDescription>
              &quot;{confirmDelete?.name}&quot; will be deleted. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button onClick={handleDelete} disabled={deleting} className="bg-red-600 text-white hover:bg-red-700">
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
