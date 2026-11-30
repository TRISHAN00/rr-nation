"use client";

import { useState } from "react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { TableBody, TableCell, TableRow } from "@/app/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import OrganizerCouponModal from "./OrganizerCouponModal";
import OrganizerCouponDeleteDialog from "./OrganizerCouponDeleteDialog";

export default function OrganizerCouponTableBody({ loading, coupons, eventId, onRefresh }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);

  if (loading) {
    return (
      <TableBody>
        <TableRow>
          <TableCell colSpan={8} className="h-24 text-center">Loading coupons...</TableCell>
        </TableRow>
      </TableBody>
    );
  }

  if (!coupons?.length) {
    return (
      <TableBody>
        <TableRow>
          <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">No coupons found.</TableCell>
        </TableRow>
      </TableBody>
    );
  }

  return (
    <>
      <TableBody>
        {coupons.map((coupon, index) => (
          <TableRow key={coupon.id}>
            <TableCell>{index + 1}</TableCell>
            <TableCell className="font-semibold">{coupon.code}</TableCell>
            <TableCell className="capitalize">{coupon.discountType}</TableCell>
            <TableCell>
              {coupon.discountType === "percentage" ? `${coupon.value}%` : `৳${coupon.value}`}
            </TableCell>
            <TableCell>{coupon.usedCount} / {coupon.usageLimit}</TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Badge variant={coupon.isActive ? "default" : "secondary"}>
                  {coupon.isActive ? "Active" : "Inactive"}
                </Badge>
                {coupon.isArchived && <Badge variant="destructive">Archived</Badge>}
              </div>
            </TableCell>
            <TableCell>{coupon.createdAt ? new Date(coupon.createdAt).toLocaleDateString("en-BD") : "-"}</TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="icon" onClick={() => { setSelectedCoupon(coupon); setEditOpen(true); }}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => { setSelectedCoupon(coupon); setDeleteOpen(true); }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>

      <OrganizerCouponModal
        open={editOpen}
        setOpen={setEditOpen}
        coupon={selectedCoupon}
        eventId={eventId}
        onRefresh={onRefresh}
      />

      <OrganizerCouponDeleteDialog
        open={deleteOpen}
        setOpen={setDeleteOpen}
        coupon={selectedCoupon}
        onSuccess={onRefresh}
      />
    </>
  );
}
