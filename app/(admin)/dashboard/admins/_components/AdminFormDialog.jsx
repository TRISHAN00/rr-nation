"use client";

import { Button } from "@/app/components/ui/button";
import { Checkbox } from "@/app/components/ui/checkbox";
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
import { Switch } from "@/app/components/ui/switch";
import { normalizePermissions } from "@/lib/admin-access";
import { checkPassword, isStrongPassword } from "@/lib/password-rules";
import { errorText } from "@/services/admin/admin.access.service";
import { Check, ChevronDown, Eye, EyeOff, Loader2, Lock, X } from "lucide-react";
import { useState } from "react";
import PermissionMatrix from "../../roles/_components/PermissionMatrix";

/**
 * Add or edit an admin and choose their roles. `admin` null = add.
 * `isSelf` = the signed-in super admin editing their own account (they
 * can't remove their own Super Admin role or deactivate themselves).
 * The parent remounts this (key) per admin, so the form starts fresh.
 */
export default function AdminFormDialog({ open, onOpenChange, admin, isSelf, roles, catalogue, onSubmit }) {
  const isEdit = Boolean(admin);
  const [form, setForm] = useState(() => ({
    firstName: admin?.firstName || "",
    lastName: admin?.lastName || "",
    email: admin?.email || "",
    password: "",
    isActive: admin ? admin.isActive !== false : true,
    roleIds: (admin?.roles || []).map((r) => r.id),
  }));
  const [showPassword, setShowPassword] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const toggleRole = (id, on) =>
    setForm((f) => ({ ...f, roleIds: on ? [...new Set([...f.roleIds, id])] : f.roleIds.filter((r) => r !== id) }));

  const superRole = roles.find((r) => r.isSuperAdmin);
  const selectedRoles = roles.filter((r) => form.roleIds.includes(r.id));
  const isSuper = selectedRoles.some((r) => r.isSuperAdmin);
  const effective = isSuper
    ? catalogue.areas.flatMap((a) => a.actions.map((x) => `${a.key}.${x}`))
    : normalizePermissions(selectedRoles.flatMap((r) => r.permissions || []), catalogue.areas);

  const passwordRules = checkPassword(form.password);
  const passwordNeeded = !isEdit || form.password.length > 0;
  const passwordOk = !passwordNeeded || isStrongPassword(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.firstName.trim()) return setError("Enter a first name");
    if (!isEdit && !form.email.trim()) return setError("Enter an email address");
    if (!passwordOk) return setError("The password does not meet all the rules");

    const payload = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), roleIds: form.roleIds };
    if (!isEdit) payload.email = form.email.trim();
    if (form.password) payload.password = form.password;
    if (isEdit && !isSelf) payload.isActive = form.isActive;

    setSaving(true);
    try {
      await onSubmit(payload);
      onOpenChange(false);
    } catch (err) {
      setError(errorText(err, "Could not save the admin"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit admin" : "Add admin"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Change this admin's details and roles."
              : "The new admin signs in at the admin login with this email and password."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="admin-first" className="mb-2">First name</Label>
              <Input id="admin-first" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="admin-last" className="mb-2">Last name</Label>
              <Input id="admin-last" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
            </div>
          </div>

          <div>
            <Label htmlFor="admin-email" className="mb-2">Email</Label>
            <Input
              id="admin-email"
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              disabled={isEdit}
              autoComplete="off"
              required={!isEdit}
            />
          </div>

          <div>
            <Label htmlFor="admin-password" className="mb-2">
              {isEdit ? "New password (leave empty to keep the current one)" : "Password"}
            </Label>
            <div className="relative">
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                autoComplete="new-password"
                className="pr-10"
                required={!isEdit}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {passwordNeeded && (
              <ul className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                {passwordRules.map((rule) => (
                  <li key={rule.label} className={`flex items-center gap-1.5 ${rule.ok ? "text-foreground" : "text-muted-foreground"}`}>
                    {rule.ok ? <Check className="h-3.5 w-3.5 text-brand" /> : <X className="h-3.5 w-3.5" />}
                    {rule.label}
                  </li>
                ))}
              </ul>
            )}
            {isEdit && form.password && (
              <p className="mt-2 text-xs text-muted-foreground">
                Setting a new password signs this admin out of their other sessions.
              </p>
            )}
          </div>

          <div>
            <p className="text-sm font-medium">Roles</p>
            <p className="mb-3 text-xs text-muted-foreground">
              The admin gets every permission of every role ticked here. Manage roles on the Roles &amp; Permissions page.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {roles.map((role) => {
                const checked = form.roleIds.includes(role.id);
                const locked = isSelf && role.id === superRole?.id && checked;
                return (
                  <label
                    key={role.id}
                    className={`flex items-start gap-3 rounded-lg border p-3 transition-colors ${
                      checked ? "border-brand/50 bg-brand/5" : "hover:bg-muted/40"
                    } ${locked ? "cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={locked}
                      onCheckedChange={(v) => toggleRole(role.id, v === true)}
                      className="mt-0.5"
                    />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-medium">
                        {role.name}
                        {role.isSystem && <Lock className="h-3 w-3 text-muted-foreground" />}
                      </span>
                      {role.description && (
                        <span className="block text-xs text-muted-foreground">{role.description}</span>
                      )}
                      {locked && (
                        <span className="block text-xs text-muted-foreground">You can&apos;t remove this from yourself.</span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
            {form.roleIds.length === 0 && (
              <p className="mt-2 text-xs text-amber-600">
                Without a role this admin can sign in but won&apos;t see any section.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
            >
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showPreview ? "rotate-180" : ""}`} />
              {showPreview ? "Hide" : "Show"} what these roles allow ({isSuper ? "everything" : `${effective.length} permissions`})
            </button>
            {showPreview && (
              <div className="mt-2 max-h-80 overflow-y-auto">
                <PermissionMatrix catalogue={catalogue} value={effective} readOnly />
              </div>
            )}
          </div>

          {isEdit && !isSelf && (
            <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
              <div>
                <p className="text-sm font-medium">Active</p>
                <p className="text-xs text-muted-foreground">
                  An inactive admin can&apos;t sign in, and their current sessions stop working.
                </p>
              </div>
              <Switch checked={form.isActive} onCheckedChange={(v) => set("isActive", v)} aria-label="Active" />
            </div>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !passwordOk} style={{ backgroundColor: "var(--color-brand)" }}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : isEdit ? "Save changes" : "Add admin"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
