"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/app/components/ui/button";
import { Checkbox } from "@/app/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import ConfirmRemoveDialog from "@/app/(dashboard)/organizer/_components/ConfirmRemoveDialog";
import {
  createOrganizerRegistrationFields,
  updateOrganizerRegistrationFields,
} from "@/services/organizer/organizer.regFormField.service";

const emptyField = (eventId, order = 0) => ({
  eventId,
  label: "",
  labelText: "",
  type: "text",
  placeholder: "",
  options: [],
  order,
  required: true,
  enabled: true,
});

const OPTION_TYPES = ["select", "radio", "checkbox"];

export default function OrganizerRegFormFieldModal({ open, setOpen, eventId, field, onRefresh }) {
  const isEdit = !!field?.id;
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([emptyField(eventId)]);
  const [pendingRemove, setPendingRemove] = useState(null);
  const originalRef = useRef(null);

  const resetForm = () => setRows([emptyField(eventId, 0)]);

  useEffect(() => {
    if (!open) return;
    if (isEdit) {
      const initial = {
        registrationFormFieldId: field.id,
        label: field.label || "",
        labelText: field.labelText || field.label || "",
        type: field.type || "text",
        placeholder: field.placeholder || "",
        options: Array.isArray(field.options) ? field.options : [],
        order: field.order ?? 0,
        required: field.required ?? true,
        enabled: field.enabled ?? true,
      };
      setRows([initial]);
      originalRef.current = JSON.parse(JSON.stringify(initial));
    } else {
      resetForm();
    }
  }, [open, isEdit, field, eventId]);

  const setRow = (index, key, value) => {
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r;
        const next = { ...r, [key]: value };
        if (key === "type" && !OPTION_TYPES.includes(value)) next.options = [];
        return next;
      }),
    );
  };

  const addRow = () => setRows((prev) => [...prev, emptyField(eventId, prev.length)]);

  const addOption = (rowIndex) => {
    setRows((prev) =>
      prev.map((r, i) =>
        i === rowIndex ? { ...r, options: [...(r.options || []), { label: "", value: "" }] } : r,
      ),
    );
  };

  const updateOption = (rowIndex, optionIndex, key, value) => {
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== rowIndex) return r;
        const options = [...(r.options || [])];
        options[optionIndex] = { ...options[optionIndex], [key]: value };
        if (key === "label" && !options[optionIndex].value) {
          options[optionIndex].value = String(value)
            .toLowerCase()
            .replace(/\s+/g, "_")
            .replace(/[^a-z0-9_]/g, "");
        }
        return { ...r, options };
      }),
    );
  };

  const confirmRemove = () => {
    if (!pendingRemove) return;

    if (pendingRemove.type === "option") {
      setRows((prev) =>
        prev.map((r, i) =>
          i === pendingRemove.rowIndex
            ? {
                ...r,
                options: (r.options || []).filter((_, oi) => oi !== pendingRemove.optionIndex),
              }
            : r,
        ),
      );
    } else {
      setRows((prev) => prev.filter((_, i) => i !== pendingRemove.rowIndex));
    }

    setPendingRemove(null);
  };

  const handleSubmit = async () => {
    const invalid = rows.some((r) => !String(r.label || "").trim() || !String(r.labelText || "").trim());
    if (invalid) {
      toast.warning("Please fill label and label text for all fields");
      return;
    }

    try {
      setLoading(true);
      if (isEdit) {
        const current = rows[0];
        const original = originalRef.current || {};
        const payloadItem = { registrationFormFieldId: Number(current.registrationFormFieldId) };

        ["label", "labelText", "type", "placeholder", "options", "order", "required", "enabled"].forEach((key) => {
          const cur = current[key];
          const orig = original[key];
          const changed = key === "options" ? JSON.stringify(cur) !== JSON.stringify(orig) : cur !== orig;
          if (!changed) return;
          if (key === "options") {
            payloadItem.options = OPTION_TYPES.includes(current.type)
              ? (cur || []).filter((opt) => String(opt.label || "").trim() !== "")
              : [];
          } else if (key === "order") {
            payloadItem.order = Number(cur);
          } else {
            payloadItem[key] = cur;
          }
        });

        if (Object.keys(payloadItem).length === 1) {
          setOpen(false);
          return;
        }

        await updateOrganizerRegistrationFields(eventId, [payloadItem]);
        toast.success("Registration field updated successfully");
      } else {
        const payload = rows.map((r, index) => ({
          eventId: Number(eventId),
          label: String(r.label).trim(),
          labelText: String(r.labelText).trim(),
          type: r.type,
          placeholder: String(r.placeholder || "").trim(),
          options: OPTION_TYPES.includes(r.type)
            ? (r.options || []).filter((opt) => String(opt.label || "").trim() !== "")
            : [],
          order: Number(r.order ?? index),
          required: Boolean(r.required),
          enabled: Boolean(r.enabled),
        }));
        await createOrganizerRegistrationFields(payload);
        toast.success("Registration field(s) created successfully");
      }

      resetForm();
      setOpen(false);
      onRefresh?.();
    } catch (error) {
      console.error("Registration field save failed:", error);
      toast.error(error?.response?.data?.message || "Failed to save registration field");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) resetForm();
      }}
    >
      <DialogContent className={isEdit ? "max-w-2xl" : "max-w-4xl"}>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Update Registration Field" : "Add Registration Form Fields"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {rows.map((row, index) => (
            <div key={index} className="flex flex-col gap-4 border p-4 rounded-lg bg-muted/30">
              <div className={`grid gap-3 ${isEdit ? "md:grid-cols-2" : "md:grid-cols-4"}`}>
                <Field label="Identifier">
                  <Input value={row.label} onChange={(e) => setRow(index, "label", e.target.value)} placeholder="e.g. full_name" />
                </Field>
                <Field label="Label Text">
                  <Input value={row.labelText} onChange={(e) => setRow(index, "labelText", e.target.value)} placeholder="e.g. Full Name" />
                </Field>
                <Field label="Type">
                  <Select value={row.type} onValueChange={(v) => setRow(index, "type", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="file">File</SelectItem>
                      <SelectItem value="radio">Radio</SelectItem>
                      <SelectItem value="checkbox">Checkbox</SelectItem>
                      <SelectItem value="textarea">Textarea</SelectItem>
                      <SelectItem value="select">Select / Dropdown</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Placeholder">
                  <Input value={row.placeholder} onChange={(e) => setRow(index, "placeholder", e.target.value)} placeholder="Enter your..." />
                </Field>
                <Field label="Sort Order">
                  <Input type="number" value={row.order} onChange={(e) => setRow(index, "order", e.target.value)} />
                </Field>
              </div>

              {OPTION_TYPES.includes(row.type) && (
                <div className="bg-background/60 p-4 rounded-md border border-dashed space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium">Options</span>
                    <Button variant="outline" size="sm" type="button" onClick={() => addOption(index)}>
                      <Plus className="h-4 w-4 mr-1" /> Add Option
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {(row.options || []).map((opt, optIndex) => (
                      <div key={optIndex} className="flex gap-2 items-center">
                        <Input
                          placeholder="Display Label"
                          value={opt.label}
                          onChange={(e) => updateOption(index, optIndex, "label", e.target.value)}
                        />
                        <Input
                          placeholder="Database Value"
                          value={opt.value}
                          onChange={(e) => updateOption(index, optIndex, "value", e.target.value)}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setPendingRemove({
                              type: "option",
                              rowIndex: index,
                              optionIndex: optIndex,
                            })
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={!!row.required} onCheckedChange={(v) => setRow(index, "required", !!v)} />
                    Required
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={!!row.enabled} onCheckedChange={(v) => setRow(index, "enabled", !!v)} />
                    Enabled
                  </label>
                </div>
                {!isEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-600"
                    onClick={() => setPendingRemove({ type: "field", rowIndex: index })}
                    disabled={rows.length === 1}
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Remove Field
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-between gap-3 pt-4 border-t">
          {!isEdit ? (
            <Button variant="outline" onClick={addRow}>
              <Plus className="h-4 w-4 mr-1" /> Add Another Field
            </Button>
          ) : <div />}
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? (isEdit ? "Updating..." : "Saving...") : isEdit ? "Update Field" : "Save All Fields"}
            </Button>
          </div>
        </div>
        </DialogContent>
      </Dialog>

      <ConfirmRemoveDialog
        open={!!pendingRemove}
        onOpenChange={(nextOpen) => !nextOpen && setPendingRemove(null)}
        title={
          pendingRemove?.type === "option" ? "Remove option?" : "Remove field?"
        }
        description={
          pendingRemove?.type === "option"
            ? "Are you sure you want to remove this option from the field?"
            : "Are you sure you want to remove this field from the list?"
        }
        confirmLabel={
          pendingRemove?.type === "option" ? "Remove Option" : "Remove Field"
        }
        onConfirm={confirmRemove}
      />
    </>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium">{label}</Label>
      {children}
    </div>
  );
}
