"use client";

import { Badge } from "@/app/components/ui/badge";
import { Package, Shirt } from "lucide-react";

export default function DashboardEventBadges({ TypeIcon, typeConfig, event }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Event Type Badge */}
      <Badge
        variant="outline"
        className={
          typeConfig?.label === "Live"
            ? "gap-1 border-red-200 bg-red-50 text-red-600"
            : "gap-1"
        }
      >
        {typeConfig?.label === "Live" && (
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
          </span>
        )}
        <TypeIcon className="h-3 w-3" />
        {typeConfig?.label}
      </Badge>

      {/* Package Badge */}
      <Badge variant="outline" className="gap-1">
        <Package className="h-3 w-3" />
        {event?.packages?.length} packages
      </Badge>

      {/* T-Shirt Badge */}
      {event.tshirtSettings?.enabled && (
        <Badge
          variant="outline"
          className={`gap-1 ${
            event.tshirtSettings.required
              ? "bg-primary/10 text-primary border-primary/20"
              : ""
          }`}
        >
          <Shirt className="h-3 w-3" />
          T-Shirt{" "}
          {event.tshirtSettings.required ? "(Required)" : "(Optional)"}
        </Badge>
      )}
    </div>
  );
}
