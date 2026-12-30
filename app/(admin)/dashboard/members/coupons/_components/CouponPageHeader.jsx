"use client";

import { Button } from "@/app/components/ui/button";
import { Download } from "lucide-react";
import { useState } from "react";
import CreateCouponModal from "./CreateCouponModal";
import { Can } from "../../../_components/Can";

export default function CouponPageHeader({ onCoupons, coupons, onExportCSV }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
      <h2 className="text-lg font-semibold">Coupons</h2>

      <div className="flex items-center gap-2">
        {coupons?.length > 0 && (
          <Button variant="outline" size="sm" onClick={onExportCSV}>
            <Download className="h-4 w-4 mr-1.5" /> Export CSV
          </Button>
        )}
        <Can permission="member_coupons.create">
        <Button onClick={() => setOpen(true)}>
          + Create Coupon
        </Button>
        </Can>
      </div>

      <CreateCouponModal open={open} setOpen={setOpen} onCoupons={onCoupons} />
    </div>
  );
}