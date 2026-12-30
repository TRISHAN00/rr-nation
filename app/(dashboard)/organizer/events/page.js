"use client";

import { Button } from "@/app/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { useDashboardOrganizerEvents } from "../context/OrganizerEventContext";
import OrgDashEventList from "./_components/OrgDashEventList";
import OrgDashEvSearch from "./_components/OrgDashEvSearch";
import OrgDashEvTab from "./_components/OrgDashEvTab";

const TYPE_VALUES = ["live", "virtual"];
const STAGE_VALUES = ["upcoming", "successful"];

export default function DashboardOrganizerEventsPage() {
  const {
    events,
    loading,
    search,
    setSearch,
    eventType,
    setEventType,
    eventStage,
    setEventStage,
    page,
    setPage,
    limit,
    totalPages,
    totalItems,
    fetchEvents,
  } = useDashboardOrganizerEvents();

  const activeTab = eventType || (eventStage === "completed" ? "successful" : eventStage);

  const handleTabChange = (value) => {
    if (!value || value === "all") {
      setEventType("");
      setEventStage("");
      return;
    }
    if (TYPE_VALUES.includes(value)) {
      setEventType(value);
      setEventStage("");
      return;
    }
    if (STAGE_VALUES.includes(value)) {
      setEventType("");
      setEventStage(value === "successful" ? "completed" : value);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center justify-between">
        <OrgDashEvSearch search={search} setSearch={setSearch} />
        <div className="flex min-w-0 flex-wrap items-center gap-4">
          <OrgDashEvTab value={activeTab} onValueChange={handleTabChange} />
          <Button asChild>
            <Link href="/organizer/events/create">
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Link>
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-muted-foreground">Loading events...</div>
      ) : events?.length > 0 ? (
        <>
          <OrgDashEventList events={events} onRefresh={fetchEvents} />
          {totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-card px-4 py-4 sm:flex-row">
              <p className="text-xs text-muted-foreground">
                Total <span className="font-bold text-foreground">{totalItems}</span> events
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <span className="text-xs font-medium">
                  Page {page} of {totalPages}<span className="hidden sm:inline"> ({limit} per page)</span>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="py-16 text-center text-muted-foreground border rounded-xl bg-card">
          No events found.
        </div>
      )}
    </div>
  );
}
