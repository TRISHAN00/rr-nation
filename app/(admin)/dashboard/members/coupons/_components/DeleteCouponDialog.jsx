"use client";

import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { deleteMemberCoupon } from "@/services/admin/admin.member.coupon.service";
import { useState } from "react";
import { toast } from "sonner";

export default function DeleteCouponDialog({
  open,
  setOpen,
  couponId,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!couponId) {
      toast.error("No coupon selected");
      return;
    }
    try {
      setLoading(true);

      await deleteMemberCoupon(couponId);

      toast.success("Coupon deleted successfully");
      onSuccess();
      setOpen(false);
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error(error?.response?.data?.message || "Failed to delete coupon");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Coupon</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-gray-500">
          Are you sure you want to delete this coupon? This action cannot be undone.
        </p>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}