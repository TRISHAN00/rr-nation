"use client";

import { useState } from "react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { TableBody, TableCell, TableRow } from "@/app/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import OrganizerTicketModal from "./OrganizerTicketModal";
import OrganizerTicketDeleteDialog from "./OrganizerTicketDeleteDialog";

export default function OrganizerTicketTableBody({ tickets, loading, onRefresh, eventId }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const handleEdit = (ticket) => {
    setSelectedTicket(ticket);
    setEditOpen(true);
  };

  const handleDeleteClick = (ticket) => {
    setSelectedTicket(ticket);
    setDeleteOpen(true);
  };

  if (loading) {
    return (
      <TableBody>
        <TableRow>
          <TableCell colSpan={8} className="h-24 text-center">
            Loading tickets...
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }

  if (!tickets?.length) {
    return (
      <TableBody>
        <TableRow>
          <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
            No tickets yet.
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }

  return (
    <>
      <TableBody>
        {tickets?.map((ticket, index) => {
          const isActive =
            ticket.isActive ?? String(ticket.status || "").toLowerCase() === "active";
          return (
          <TableRow key={ticket.id}>
            <TableCell className="font-medium">{index + 1}</TableCell>
            <TableCell>{ticket.name}</TableCell>
            <TableCell>{ticket.distance}</TableCell>
            <TableCell>৳{ticket.price}</TableCell>
            <TableCell>{ticket.availableSlots}</TableCell>
            <TableCell>{ticket.usedSlots ?? 0}</TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Badge variant={isActive ? "default" : "secondary"}>
                  {isActive ? "Active" : "Inactive"}
                </Badge>
                {ticket.isArchived && <Badge variant="destructive">Archived</Badge>}
              </div>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="icon" onClick={() => handleEdit(ticket)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => handleDeleteClick(ticket)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
          );
        })}
      </TableBody>

      <OrganizerTicketModal
        open={editOpen}
        setOpen={setEditOpen}
        ticket={selectedTicket}
        onRefresh={onRefresh}
        eventId={eventId}
      />

      <OrganizerTicketDeleteDialog
        open={deleteOpen}
        setOpen={setDeleteOpen}
        ticket={selectedTicket}
        onSuccess={onRefresh}
      />
    </>
  );
}
