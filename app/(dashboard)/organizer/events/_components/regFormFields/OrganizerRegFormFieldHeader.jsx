"use client";

import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Plus } from "lucide-react";
import OrganizerRegFormFieldModal from "./OrganizerRegFormFieldModal";

export default function OrganizerRegFormFieldHeader({ eventId, onRefresh }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
      <h2 className="text-lg font-semibold">Registration Form Fields</h2>

      <Button className="flex gap-x-1" onClick={() => setOpen(true)}>
        <Plus />
        Add Field
      </Button>

      <OrganizerRegFormFieldModal
        open={open}
        setOpen={setOpen}
        eventId={eventId}
        onRefresh={onRefresh}
      />
    </div>
  );
}
