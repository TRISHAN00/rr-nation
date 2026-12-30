"use client";

import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Plus } from "lucide-react";
import OrganizerCouponModal from "./OrganizerCouponModal";

export default function OrganizerCouponHeader({ eventId, onRefresh }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
      <h2 className="text-lg font-semibold">Coupons</h2>

      <Button className="flex gap-x-1" onClick={() => setOpen(true)}>
        <Plus />
        Create Coupon
      </Button>

      <OrganizerCouponModal open={open} setOpen={setOpen} eventId={eventId} onRefresh={onRefresh} />
    </div>
  );
}
