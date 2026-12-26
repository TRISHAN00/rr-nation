"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { useAuthContext } from "@/context/AuthContext";
import api from "@/lib/api";
import { getProfileData, updatePassword, updateProfile } from "@/services/user.service";
import { Camera, Check, Eye, EyeOff, KeyRound, Loader2, Save, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// Same rules as the backend's @IsStrongPassword() default.
const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "An uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "A lowercase letter", test: (p) => /[a-z]/.test(p) },
  { label: "A number", test: (p) => /\d/.test(p) },
  { label: "A symbol (e.g. ! @ # $)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const errorMessage = (err, fallback) => {
  const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message;
  if (Array.isArray(msg)) return msg.join(", ");
  return msg || fallback;
};

const initialsOf = (user) =>
  [user?.firstName, user?.lastName]
    .filter(Boolean)
    .map((s) => s[0])
    .join("")
    .toUpperCase() || "AD";

// Keep the cached login data in step, so the header and a page reload show
// the new values (the admin session hydrates from localStorage).
const storeUser = (next) => {
  try {
    const stored = JSON.parse(localStorage.getItem("userData") || "null") || {};
    localStorage.setItem("userData", JSON.stringify({ ...stored, ...next }));
  } catch {
    localStorage.setItem("userData", JSON.stringify(next));
  }
};

function PasswordInput({ id, value, onChange, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="pr-10"
        required
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function AdminProfilePage() {
  const { user, setUser } = useAuthContext();
  const [profile, setProfile] = useState(user);
  const [form, setForm] = useState({ firstName: "", lastName: "", userName: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [changingPassword, setChangingPassword] = useState(false);

  // Load fresh data from the server; fall back to the cached login data.
  useEffect(() => {
    let active = true;
    getProfileData()
      .then((fresh) => {
        if (active && fresh) setProfile(fresh);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!profile) return;
    setForm({
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
      userName: profile.userName || "",
      phone: profile.phone || "",
    });
  }, [profile]);

  const applyUser = (next) => {
    setProfile((prev) => ({ ...prev, ...next }));
    setUser?.((prev) => ({ ...prev, ...next }));
    storeUser(next);
  };

  // The backend only lets a phone number be set once here (changing an
  // existing one needs verification), so it is editable only while empty.
  const phoneLocked = Boolean(profile?.phone);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!form.firstName.trim()) return toast.error("First name is required");

    const payload = {};
    for (const field of ["firstName", "lastName", "userName"]) {
      const value = form[field].trim();
      if (value && value !== (profile?.[field] || "")) payload[field] = value;
    }
    if (!phoneLocked && form.phone.trim()) payload.phone = form.phone.trim();

    if (!Object.keys(payload).length) return toast.info("Nothing to update");

    setSaving(true);
    try {
      const res = await updateProfile(payload);
      const userData = res?.data?.userData;
      applyUser(userData ? { ...userData } : payload);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(errorMessage(err, "Could not update profile"));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 2 * 1024 * 1024) return toast.error("Image must be smaller than 2 MB");

    // The server saves uploads under the file's own name: give it a unique
    // one so it cannot replace someone else's photo with the same name.
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const renamed = new File([file], `admin-${profile?.id || "user"}-${Date.now()}.${ext}`, {
      type: file.type,
    });

    const formData = new FormData();
    formData.append("file", renamed);
    setUploading(true);
    try {
      const { data } = await api.post("/auth/user/upload-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const image = data?.data?.image;
      if (!image) throw new Error("Upload failed");
      applyUser({ image });
      toast.success("Photo updated");
    } catch (err) {
      toast.error(errorMessage(err, "Could not upload photo"));
    } finally {
      setUploading(false);
    }
  };

  const ruleResults = PASSWORD_RULES.map((rule) => ({ ...rule, ok: rule.test(passwords.next) }));
  const passwordStrong = ruleResults.every((r) => r.ok);
  const confirmMatches = passwords.confirm.length > 0 && passwords.confirm === passwords.next;

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.current) return toast.error("Enter your current password");
    if (!passwordStrong) return toast.error("The new password does not meet all the rules");
    if (passwords.next !== passwords.confirm) return toast.error("New passwords do not match");
    if (passwords.next === passwords.current) {
      return toast.error("The new password must be different from the current one");
    }

    setChangingPassword(true);
    try {
      await updatePassword({ currentPassword: passwords.current, newPassword: passwords.next });
      toast.success("Password changed. Use the new password next time you sign in.");
      setPasswords({ current: "", next: "", confirm: "" });
    } catch (err) {
      const status = err?.response?.status;
      toast.error(
        status === 401
          ? "Current password is incorrect"
          : errorMessage(err, "Could not change password"),
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(" ");

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold text-foreground">My Profile</h1>
        <p className="text-muted-foreground">Update your admin account details and password</p>
      </div>

      {/* Photo + summary */}
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-4 py-8 text-center">
          <div className="relative">
            <Avatar className="h-28 w-28">
              {profile?.image && <AvatarImage src={profile.image} alt={fullName || "Profile photo"} />}
              <AvatarFallback className="bg-primary text-2xl text-primary-foreground">
                {initialsOf(profile)}
              </AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow hover:opacity-90 disabled:opacity-60"
              aria-label="Change photo"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{fullName || "Admin"}</p>
            {profile?.email && <p className="text-sm text-muted-foreground">{profile.email}</p>}
            {profile?.role?.title && (
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-primary">
                {profile.role.title}
              </p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">JPG, PNG or GIF, up to 2 MB.</p>
          </div>
        </CardContent>
      </Card>

      {/* Personal information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display text-lg">
            <UserRound className="h-5 w-5 text-primary" />
            Personal Information
          </CardTitle>
          <CardDescription>Your name as it appears in the dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  value={form.firstName}
                  onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  value={form.lastName}
                  onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="userName">Username</Label>
                <Input
                  id="userName"
                  value={form.userName}
                  onChange={(e) => setForm((f) => ({ ...f, userName: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  disabled={phoneLocked}
                  placeholder="01XXXXXXXXX"
                />
                {phoneLocked && (
                  <p className="text-xs text-muted-foreground">
                    A saved phone number can&apos;t be changed here.
                  </p>
                )}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={profile?.email || ""} disabled />
              <p className="text-xs text-muted-foreground">
                Your sign-in email can&apos;t be changed here.
              </p>
            </div>
            <Button type="submit" disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change password */}
      <Card id="password" className="scroll-mt-20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display text-lg">
            <KeyRound className="h-5 w-5 text-primary" />
            Change Password
          </CardTitle>
          <CardDescription>You stay signed in after changing it</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="currentPassword">Current password</Label>
              <PasswordInput
                id="currentPassword"
                value={passwords.current}
                onChange={(v) => setPasswords((p) => ({ ...p, current: v }))}
                placeholder="Enter current password"
                autoComplete="current-password"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="newPassword">New password</Label>
                <PasswordInput
                  id="newPassword"
                  value={passwords.next}
                  onChange={(v) => setPasswords((p) => ({ ...p, next: v }))}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirm new password</Label>
                <PasswordInput
                  id="confirmPassword"
                  value={passwords.confirm}
                  onChange={(v) => setPasswords((p) => ({ ...p, confirm: v }))}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
                {passwords.confirm && !confirmMatches && (
                  <p className="text-xs text-destructive">Passwords do not match</p>
                )}
              </div>
            </div>

            <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
              {ruleResults.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 ${rule.ok ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {rule.ok ? (
                    <Check className="h-4 w-4 text-primary" aria-label="met" />
                  ) : (
                    <X className="h-4 w-4" aria-label="not met" />
                  )}
                  {rule.label}
                </li>
              ))}
            </ul>

            <Button
              type="submit"
              disabled={changingPassword || !passwords.current || !passwordStrong || !confirmMatches}
              className="gap-2"
            >
              {changingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              {changingPassword ? "Updating..." : "Update password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
