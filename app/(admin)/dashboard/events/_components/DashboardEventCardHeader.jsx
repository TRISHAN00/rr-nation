"use client";

import { Button } from "@/app/components/ui/button";
import { CardHeader, CardTitle } from "@/app/components/ui/card";
import { CollapsibleTrigger } from "@/app/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit,
  Eye,
  MoreHorizontal,
  Trash2,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import DashboardEventBadges from "./DashboardEventCardBadge";
import { usePermissions } from "../../hooks/usePermissions";

export default function DashboardEventCardHeader({
  TypeIcon,
  typeConfig,
  expandedEvent,
  event,
  onDelete,
  onApprovalChange,
  loading,
}) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const { can } = usePermissions();
  const canEdit = can("events.update");
  const canDelete = can("events.delete");
  const status = String(event?.adminApproval || "pending").toLowerCase();
  const canApprove = canEdit && status !== "approved";
  const canReject = canEdit && status !== "rejected";

  return (
    <CardHeader className="pb-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <DashboardEventBadges
            TypeIcon={TypeIcon}
            typeConfig={typeConfig}
            event={event}
          />
          <CardTitle className="font-display text-xl">{event.name}</CardTitle>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {
            event?.packages?.length > 0 && <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1">
                {expandedEvent === event.id ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                {expandedEvent === event.id ? "Hide Packages" : "View Packages"}
              </Button>
            </CollapsibleTrigger>
          }


          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/events/${event?.id}`}>
                  <Eye className="mr-2 h-4 w-4" /> View Details
                </Link>
              </DropdownMenuItem>
              {canEdit && (
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/events/edit/${event.id}`}>
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </Link>
                </DropdownMenuItem>
              )}
              {canApprove && (
                <DropdownMenuItem
                  className="text-emerald-600 focus:text-emerald-600"
                  disabled={loading}
                  onSelect={(e) => {
                    e.preventDefault();
                    onApprovalChange?.(event.id, "approved");
                  }}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" /> Approve
                </DropdownMenuItem>
              )}
              {canReject && (
                <DropdownMenuItem
                  className="text-rose-600 focus:text-rose-600"
                  disabled={loading}
                  onSelect={(e) => {
                    e.preventDefault();
                    onApprovalChange?.(event.id, "rejected");
                  }}
                >
                  <XCircle className="mr-2 h-4 w-4" /> Reject
                </DropdownMenuItem>
              )}
              {canDelete && (
                <DropdownMenuItem
                  className="text-destructive"
                  onSelect={(e) => {
                    e.preventDefault();
                    setShowDeleteModal(true);
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              event <strong>{event.name}</strong> and remove all associated
              data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={loading}
            >
              {loading ? "Deleting..." : "Delete Event"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CardHeader>
  );
}
