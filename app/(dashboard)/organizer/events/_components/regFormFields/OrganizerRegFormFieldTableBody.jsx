"use client";

import { useState } from "react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { TableBody, TableCell, TableRow } from "@/app/components/ui/table";
import { Asterisk, Pencil, Trash2 } from "lucide-react";
import OrganizerRegFormFieldModal from "./OrganizerRegFormFieldModal";
import OrganizerRegFormFieldDeleteDialog from "./OrganizerRegFormFieldDeleteDialog";

export default function OrganizerRegFormFieldTableBody({ loading, fields, onRefresh, eventId }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedField, setSelectedField] = useState(null);

  const handleEdit = (field) => {
    setSelectedField(field);
    setEditOpen(true);
  };

  const handleDeleteClick = (field) => {
    setSelectedField(field);
    setDeleteOpen(true);
  };

  return (
    <>
      <TableBody>
        {loading ? (
          <TableRow>
            <TableCell colSpan={7} className="h-24 text-center">
              Loading registration fields...
            </TableCell>
          </TableRow>
        ) : fields?.length ? (
          fields.map((field, index) => (
            <TableRow key={field.id}>
              <TableCell className="font-medium text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="font-semibold capitalize">
                <div className="flex items-center gap-1">
                  {field.labelText || field.label}
                  {field.required && <Asterisk className="h-3 w-3 text-destructive" strokeWidth={3} />}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="uppercase text-[10px] tracking-wider">
                  {field.type}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground italic max-w-[200px] truncate">
                {field.placeholder || "No placeholder"}
              </TableCell>
              <TableCell>
                <span className="bg-secondary px-2 py-1 rounded text-xs font-mono">{field.order}</span>
              </TableCell>
              <TableCell>
                <Badge variant={field.enabled ?? field.isActive ? "default" : "secondary"}>
                  {(field.enabled ?? field.isActive) ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="icon" onClick={() => handleEdit(field)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDeleteClick(field)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
              No registration fields found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>

      <OrganizerRegFormFieldModal
        open={editOpen}
        setOpen={setEditOpen}
        field={selectedField}
        eventId={eventId}
        onRefresh={onRefresh}
      />

      <OrganizerRegFormFieldDeleteDialog
        open={deleteOpen}
        setOpen={setDeleteOpen}
        field={selectedField}
        onSuccess={onRefresh}
      />
    </>
  );
}
