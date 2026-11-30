"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent } from "@/app/components/ui/card";
import { Table } from "@/app/components/ui/table";
import { toast } from "sonner";
import { getOrganizerEventCouponsByEventId } from "@/app/(dashboard)/organizer/services/organizer.coupone.service";
import OrganizerCouponHeader from "./OrganizerCouponHeader";
import OrganizerCouponTableBody from "./OrganizerCouponTableBody";
import OrganizerCouponTableHeader from "./OrganizerCouponTableHeader";

export default function OrganizerCouponList({ eventId }) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCoupons = useCallback(async () => {
    if (!eventId) return;
    try {
      setLoading(true);
      const res = await getOrganizerEventCouponsByEventId(eventId);
      setCoupons(res?.data || []);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Failed to load coupons");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  return (
    <>
      <OrganizerCouponHeader eventId={eventId} onRefresh={fetchCoupons} />
      <Card className="border-border bg-card shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <OrganizerCouponTableHeader />
            <OrganizerCouponTableBody
              loading={loading}
              coupons={coupons}
              eventId={eventId}
              onRefresh={fetchCoupons}
            />
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
