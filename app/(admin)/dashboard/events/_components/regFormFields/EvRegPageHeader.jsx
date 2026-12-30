"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import CreateEvRegFormFieldsModal from "./CreateEvRegFormFieldsModal";
import { Can } from "../../../_components/Can";

export default function EvRegPageHeader({ eventId, onRefresh }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
      <h2 className="text-lg font-semibold">Event Registration Fields</h2>

      <Can anyOf={["events.create","events.update"]}>
      <Button className={` flex gap-x-1`} onClick={() => setOpen(true)}>
        <Plus />
        Add Field
      </Button>
      </Can>

      <CreateEvRegFormFieldsModal open={open} setOpen={setOpen} eventId={eventId} onRefresh={onRefresh} />
    </div>
  )
}
