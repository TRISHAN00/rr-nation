"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent } from "@/app/components/ui/card";
import { Table } from "@/app/components/ui/table";
import { toast } from "sonner";
import { getOrganizerRegistrationFormFields } from "@/services/organizer/organizer.regFormField.service";
import OrganizerRegFormFieldHeader from "./OrganizerRegFormFieldHeader";
import OrganizerRegFormFieldTableBody from "./OrganizerRegFormFieldTableBody";
import OrganizerRegFormFieldTableHeader from "./OrganizerRegFormFieldTableHeader";

export default function OrganizerRegFormFieldList({ eventId }) {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFields = useCallback(async () => {
    if (!eventId) return;
    try {
      setLoading(true);
      const res = await getOrganizerRegistrationFormFields(eventId);
      setFields(res?.data || []);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Failed to load registration fields");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  return (
    <>
      <OrganizerRegFormFieldHeader eventId={eventId} onRefresh={fetchFields} />

      <Card className="border-border bg-card shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <OrganizerRegFormFieldTableHeader />
            <OrganizerRegFormFieldTableBody
              loading={loading}
              fields={fields}
              eventId={eventId}
              onRefresh={fetchFields}
            />
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
