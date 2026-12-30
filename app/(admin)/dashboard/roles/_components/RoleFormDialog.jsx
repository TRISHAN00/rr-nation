"use client";

import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { normalizePermissions } from "@/lib/admin-access";
import { errorText } from "@/services/admin/admin.access.service";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import PermissionMatrix from "./PermissionMatrix";

/**
 * Create, edit, duplicate or (for built-in roles) just view a role.
 * mode: "create" | "edit" | "view". `role` pre-fills the form.
 * The parent remounts this (key) per role, so the form starts fresh.
 */
export default function RoleFormDialog({ open, onOpenChange, mode, role, catalogue, onSubmit }) {
  const readOnly = mode === "view";
  const [name, setName] = useState(role?.name || "");
  const [description, setDescription] = useState(role?.description || "");
  const [permissions, setPermissions] = useState(() =>
    normalizePermissions(role?.permissions || [], catalogue?.areas),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const allKeys = (catalogue?.areas || []).flatMap((a) => a.actions.map((x) => `${a.key}.${x}`));
  const areasCovered = new Set(permissions.map((k) => k.split(".")[0])).size;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Enter a role name");
    setSaving(true);
    try {
      await onSubmit({ name: name.trim(), description: description.trim(), permissions });
      onOpenChange(false);
    } catch (err) {
      setError(errorText(err, "Could not save the role"));
    } finally {
      setSaving(false);
    }
  };

  const title = readOnly ? role?.name : mode === "edit" ? "Edit role" : "Create role";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {readOnly
              ? "Built-in role. It has every permission and can't be changed."
              : "Admins with this role can do everything ticked below. An admin with several roles gets all of their permissions."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:min-h-0 sm:flex-1">
          {!readOnly && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="role-name" className="mb-2">Name</Label>
                <Input
                  id="role-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Order Desk"
                  maxLength={60}
                  required
                />
              </div>
              <div>
                <Label htmlFor="role-description" className="mb-2">Description</Label>
                <Textarea
                  id="role-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What this role is for"
                  maxLength={255}
                  rows={1}
                  className="min-h-9"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {permissions.length} of {allKeys.length} permissions · {areasCovered} area{areasCovered === 1 ? "" : "s"}
            </p>
            {!readOnly && (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setPermissions(normalizePermissions(allKeys, catalogue?.areas))}>
                  Select all
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setPermissions(allKeys.filter((k) => k.endsWith(".view")))}>
                  View only
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setPermissions([])}>
                  Clear
                </Button>
              </div>
            )}
          </div>

          <div className="sm:min-h-0 sm:flex-1 sm:overflow-y-auto">
            <PermissionMatrix
              catalogue={catalogue}
              value={permissions}
              onChange={readOnly ? undefined : setPermissions}
              readOnly={readOnly}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              {readOnly ? "Close" : "Cancel"}
            </Button>
            {!readOnly && (
              <Button type="submit" disabled={saving} style={{ backgroundColor: "var(--color-brand)" }}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === "edit" ? "Save changes" : "Create role"}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
