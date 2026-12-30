"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import CreateEvTicketModal from "./CreateEvTicketModal";
import { Can } from "../../../_components/Can";

export default function EvTicketPageHeader({ eventId, onRefresh }  ) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold">Tickets</h2>

            <Can anyOf={["events.create","events.update"]}>
            <Button className={` flex gap-x-1`} onClick={() => setOpen(true)}>
                <Plus />
                Create Ticket
            </Button>
            </Can>

            <CreateEvTicketModal open={open} setOpen={setOpen} eventId={eventId} onRefresh={onRefresh} />
        </div>
    )
}
