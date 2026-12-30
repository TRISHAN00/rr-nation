"use client";

import { useEffect, useState } from "react";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Switch } from "@/app/components/ui/switch";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmRemoveDialog from "@/app/(dashboard)/organizer/_components/ConfirmRemoveDialog";
import {
  createOrganizerEventCoupon,
  toggleOrganizerEventCouponActiveInactive,
  updateOrganizerEventCouponById,
} from "@/app/(dashboard)/organizer/services/organizer.coupone.service";

const emptyCoupon = (eventId) => ({
  eventId,
  code: "",
  discountType: "fixed",
  value: "",
  usageLimit: "",
  isActive: true,
});

export default function OrganizerCouponModal({ open, setOpen, eventId, coupon, onRefresh }) {
  const isEdit = !!coupon?.id;
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([emptyCoupon(eventId)]);
  const [removeIndex, setRemoveIndex] = useState(null);

  const resetForm = () => setRows([emptyCoupon(eventId)]);

  useEffect(() => {
    if (!open) return;
    if (isEdit) {
      setRows([
        {
          discountCouponId: coupon.id,
          code: coupon.code || "",
          discountType: coupon.discountType || "fixed",
          value: coupon.value ?? "",
          usageLimit: coupon.usageLimit ?? "",
          isActive: coupon.isActive ?? true,
        },
      ]);
    } else {
      resetForm();
    }
  }, [open, isEdit, coupon, eventId]);

  const setRow = (index, key, value) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, [key]: value } : r)));
  };
  const addRow = () => setRows((prev) => [...prev, emptyCoupon(eventId)]);

  const confirmRemoveRow = () => {
    if (removeIndex !== null) {
      setRows((prev) => prev.filter((_, i) => i !== removeIndex));
    }
    setRemoveIndex(null);
  };

  const handleSubmit = async () => {
    const invalid = rows.some((r) => !String(r.code || "").trim() || r.value === "" || r.usageLimit === "");
    if (invalid) {
      toast.warning("Please fill all coupon fields");
      return;
    }

    try {
      setLoading(true);
      if (isEdit) {
        const r = rows[0];
        const payload = [
          {
            discountCouponId: r.discountCouponId,
            code: String(r.code).trim(),
            discountType: r.discountType,
            value: Number(r.value),
            usageLimit: Number(r.usageLimit),
          },
        ];
        await updateOrganizerEventCouponById(eventId, payload);
        if ((r.isActive ?? true) !== (coupon.isActive ?? true)) {
          await toggleOrganizerEventCouponActiveInactive(coupon.id);
        }
        toast.success("Coupon updated successfully");
      } else {
        const payload = rows.map((r) => ({
          eventId: Number(eventId),
          code: String(r.code).trim(),
          discountType: r.discountType,
          value: Number(r.value),
          usageLimit: Number(r.usageLimit),
        }));
        await createOrganizerEventCoupon(payload);
        toast.success("Coupon(s) created successfully");
      }
      resetForm();
      setOpen(false);
      onRefresh?.();
    } catch (error) {
      console.error("Coupon save failed:", error);
      toast.error(error?.response?.data?.message || "Failed to save coupon");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) resetForm();
      }}
    >
      <DialogContent className={isEdit ? "max-w-lg" : "max-w-3xl"}>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Coupon" : "Create Coupons"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {rows.map((row, index) => (
            <div
              key={index}
              className={`grid gap-3 border p-3 rounded-lg bg-muted/30 ${isEdit ? "grid-cols-1" : "md:grid-cols-5 items-end"}`}
            >
              <Field label="Coupon Code">
                <Input
                  placeholder="Coupon Code"
                  value={row.code}
                  onChange={(e) => setRow(index, "code", e.target.value.toUpperCase())}
                />
              </Field>

              <Field label="Discount Type">
                <Select value={row.discountType} onValueChange={(v) => setRow(index, "discountType", v)}>
                  <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed</SelectItem>
                    <SelectItem value="percentage">Percentage</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field label={row.discountType === "percentage" ? "Discount Percentage (%)" : "Discount Amount (৳)"}>
                <Input
                  type="number"
                  placeholder="Value"
                  value={row.value}
                  onChange={(e) => setRow(index, "value", e.target.value)}
                />
              </Field>

              <Field label="Usage Limit">
                <Input
                  type="number"
                  placeholder="Usage Limit"
                  value={row.usageLimit}
                  onChange={(e) => setRow(index, "usageLimit", e.target.value)}
                />
              </Field>

              {!isEdit ? (
                <Button variant="ghost" size="icon" onClick={() => setRemoveIndex(index)} disabled={rows.length === 1}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              ) : (
                <div className="flex items-center justify-between border rounded-md p-3">
                  <Label>Active Status</Label>
                  <Switch checked={!!row.isActive} onCheckedChange={(v) => setRow(index, "isActive", v)} />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-between gap-3 pt-4 border-t">
          {!isEdit ? (
            <Button variant="outline" onClick={addRow}>
              <Plus className="h-4 w-4 mr-1" /> Add More
            </Button>
          ) : <div />}
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? (isEdit ? "Updating..." : "Creating...") : isEdit ? "Update Coupon" : "Create Coupons"}
            </Button>
          </div>
        </div>
        </DialogContent>
      </Dialog>

      <ConfirmRemoveDialog
        open={removeIndex !== null}
        onOpenChange={(nextOpen) => !nextOpen && setRemoveIndex(null)}
        title="Remove coupon?"
        description="Are you sure you want to remove this coupon from the list?"
        confirmLabel="Remove Coupon"
        onConfirm={confirmRemoveRow}
      />
    </>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium">{label}</Label>
      {children}
    </div>
  );
}
