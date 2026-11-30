"use client";

import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { toast } from "sonner";
import { deleteOrganizerTicket } from "../../../services/organizer.ticket.service";

export default function OrganizerTicketDeleteDialog({
  open,
  setOpen,
  ticket,
  ticketId,
  ticketName,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const id = ticket?.id ?? ticketId;
  const name = ticket?.name ?? ticketName;

  const handleDelete = async () => {
    if (!id) return;
    try {
      setLoading(true);
      await deleteOrganizerTicket(id);
      toast.success("Ticket deleted successfully");
      onSuccess?.();
      setOpen(false);
    } catch (error) {
      console.error("Ticket deletion failed:", error);
      toast.error(error?.response?.data?.message || "Failed to delete ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Ticket</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the ticket{" "}
            <span className="font-semibold text-foreground">
              {name || "this ticket"}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading ? "Deleting..." : "Delete Ticket"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
