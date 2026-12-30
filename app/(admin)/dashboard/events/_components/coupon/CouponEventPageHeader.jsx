"use client"
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import CreateEventCouponModal from "./CreateEventCouponModal";
import { Can } from "../../../_components/Can";

export default function CouponEventPageHeader({ onCoupons, eventId }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold">Coupons</h2>

            <Can permission="event_coupons.create">
            <Button className={` flex gap-x-1`} onClick={() => setOpen(true)}>
                <Plus />
                Create Coupon
            </Button>
            </Can>

            <CreateEventCouponModal open={open} setOpen={setOpen} onCoupons={onCoupons} eventId={eventId} />
        </div>
    )
}
