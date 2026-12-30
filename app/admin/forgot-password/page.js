"use client";

import Logo from "@/app/components/common/Logo";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { checkPassword, isStrongPassword } from "@/lib/password-rules";
import { forgotPassword } from "@/services/auth.service";
import { sendOtp, verifyOtp } from "@/services/otp.service";
import { ArrowLeft, Check, CheckCircle2, Eye, EyeOff, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// Admin accounts are role 2 on the backend (customers are role 1). The reset
// only changes the password of the admin account with this email.
const ADMIN_ROLE_ID = 2;
const RESEND_SECONDS = 60;

const errorMessage = (err, fallback) => {
  const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message;
  if (Array.isArray(msg)) return msg.join(", ");
  return msg || fallback;
};

function PasswordField({ id, label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <Label htmlFor={id} className="mb-2">{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="pr-10"
          required
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

export default function AdminForgotPasswordPage() {
  // 1 = email, 2 = code, 3 = new password, 4 = done
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const run = async (fn) => {
    setLoading(true);
    setError("");
    setInfo("");
    try {
      await fn();
    } finally {
      setLoading(false);
    }
  };

  const requestCode = () =>
    run(async () => {
      try {
        await sendOtp({ email: email.trim(), otpType: "PASSWORD_RESET", type: "EMAIL" });
        setOtp("");
        setStep(2);
        setResendIn(RESEND_SECONDS);
        setInfo(`If an admin account uses ${email.trim()}, a 6-digit code has been sent to it. It is valid for 5 minutes.`);
      } catch (err) {
        setError(errorMessage(err, "Could not send the code. Please try again."));
      }
    });

  const handleSendCode = (e) => {
    e.preventDefault();
    if (!email.trim()) return setError("Enter your email address");
    requestCode();
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) return setError("Enter the 6-digit code from the email");
    run(async () => {
      try {
        await verifyOtp({ email: email.trim(), otp, otpType: "PASSWORD_RESET", type: "EMAIL" });
        setStep(3);
      } catch (err) {
        setError(errorMessage(err, "That code is not valid. Check it or request a new one."));
      }
    });
  };

  const rules = checkPassword(password);
  const strong = isStrongPassword(password);
  const matches = confirm.length > 0 && confirm === password;

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!strong) return setError("The new password does not meet all the rules");
    if (!matches) return setError("Passwords do not match");
    run(async () => {
      try {
        await forgotPassword({
          email: email.trim(),
          otp,
          password,
          roleId: ADMIN_ROLE_ID,
        });
        setStep(4);
      } catch (err) {
        const status = err?.response?.status;
        setError(
          status === 404
            ? "No admin account uses this email address."
            : errorMessage(err, "Could not reset the password. Please start again."),
        );
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        <div className="text-center mb-6">
          <Logo />
        </div>

        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold text-dark">
            {step === 4 ? "Password reset" : "Reset admin password"}
          </h1>
          {step < 4 && (
            <p className="mt-1 text-sm text-gray-500">
              Step {step} of 3 ·{" "}
              {step === 1 ? "Enter your email" : step === 2 ? "Enter the code" : "Choose a new password"}
            </p>
          )}
        </div>

        {info && step === 2 && (
          <p className="mb-4 rounded-lg bg-brand/10 px-3 py-2 text-sm text-dark">{info}</p>
        )}

        {/* Step 1: email */}
        {step === 1 && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <Label htmlFor="email" className="mb-2">Admin email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                autoComplete="email"
                required
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button className="w-full" disabled={loading} style={{ backgroundColor: "var(--color-brand)" }}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send code"}
            </Button>
          </form>
        )}

        {/* Step 2: code */}
        {step === 2 && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <Label htmlFor="otp" className="mb-2">6-digit code</Label>
              <Input
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="text-center text-lg tracking-[0.5em]"
                required
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button className="w-full" disabled={loading} style={{ backgroundColor: "var(--color-brand)" }}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify code"}
            </Button>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => { setStep(1); setError(""); setInfo(""); }}
                className="text-gray-500 hover:text-dark"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={requestCode}
                disabled={loading || resendIn > 0}
                className="font-medium text-brand hover:underline disabled:text-gray-400 disabled:no-underline"
              >
                {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: new password */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <PasswordField
              id="password"
              label="New password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
            />
            <PasswordField
              id="confirm"
              label="Confirm new password"
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
            />
            {confirm && !matches && <p className="text-xs text-red-500">Passwords do not match</p>}

            <ul className="grid gap-1.5 text-sm">
              {rules.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 ${rule.ok ? "text-dark" : "text-gray-400"}`}
                >
                  {rule.ok ? <Check className="h-4 w-4 text-brand" /> : <X className="h-4 w-4" />}
                  {rule.label}
                </li>
              ))}
            </ul>

            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button
              className="w-full"
              disabled={loading || !strong || !matches}
              style={{ backgroundColor: "var(--color-brand)" }}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reset password"}
            </Button>
          </form>
        )}

        {/* Step 4: done */}
        {step === 4 && (
          <div className="space-y-5 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-brand" />
            <p className="text-sm text-gray-600">
              Your admin password has been changed. Sign in with the new password.
            </p>
            <Button asChild className="w-full" style={{ backgroundColor: "var(--color-brand)" }}>
              <Link href="/admin/login">Go to admin login</Link>
            </Button>
          </div>
        )}

        {step < 4 && (
          <div className="mt-6 text-center">
            <Link href="/admin/login" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-dark">
              <ArrowLeft className="h-4 w-4" /> Back to login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
