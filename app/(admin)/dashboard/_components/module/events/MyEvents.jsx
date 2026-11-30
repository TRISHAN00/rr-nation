"use client";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import { format, parseISO } from "date-fns";
import { Download, Eye, MoreHorizontal, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { EventDetailDialog } from "./EventDetailDialog";

function EventFilters({
  searchName,
  onSearchNameChange,
  filterDate,
  onFilterDateChange,
  onClearFilters,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <input
        value={searchName}
        onChange={(event) => onSearchNameChange?.(event.target.value)}
        placeholder="Search events"
        className="h-9 rounded-md border border-border bg-background px-3 text-sm"
      />
      <input
        type="date"
        value={filterDate}
        onChange={(event) => onFilterDateChange?.(event.target.value)}
        className="h-9 rounded-md border border-border bg-background px-3 text-sm"
      />
      <Button variant="outline" onClick={onClearFilters}>
        Clear
      </Button>
    </div>
  );
}

function StatusBadge({ status, type }) {
  const value = String(status || "").toLowerCase();
  const tone =
    value === "cancelled" || value === "failed"
      ? "destructive"
      : value === "open" || value === "paid" || value === "completed"
        ? "default"
        : "secondary";
  return (
    <Badge variant={tone}>
      {type ? `${type}: ` : ""}
      {status || "N/A"}
    </Badge>
  );
}

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [cancellingEvent, setCancellingEvent] = useState(null);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [viewingEvent, setViewingEvent] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  // Filtered events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesName = event.name
        .toLowerCase()
        .includes(searchName.toLowerCase());
      const matchesDate = filterDate ? event.date === filterDate : true;
      return matchesName && matchesDate;
    });
  }, [events, searchName, filterDate]);

  const handleClearFilters = () => {
    setSearchName("");
    setFilterDate("");
  };

  const handleOpenView = (event) => {
    setViewingEvent(event);
    setIsDetailDialogOpen(true);
  };

  const handleOpenCancel = (event) => {
    setCancellingEvent(event);
    setIsCancelDialogOpen(true);
  };

  const handleConfirmCancel = () => {
    if (!cancellingEvent) return;

    setEvents((prev) =>
      prev.map((e) =>
        e.id === cancellingEvent.id
          ? { ...e, registrationStatus: "Cancelled" }
          : e
      )
    );

    toast.error(
      `Your registration for "${cancellingEvent.name}" has been cancelled.`,
    );

    setCancellingEvent(null);
    setIsCancelDialogOpen(false);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          My Events
        </h2>
        <p className="text-muted-foreground">
          View and manage all your event registrations.
        </p>
      </div>

      {/* Filters */}
      <Card className="stat-card-shadow">
        <CardContent className="pt-6">
          <EventFilters
            searchName={searchName}
            onSearchNameChange={setSearchName}
            filterDate={filterDate}
            onFilterDateChange={setFilterDate}
            onClearFilters={handleClearFilters}
          />
        </CardContent>
      </Card>

      {/* Desktop Table */}
      <Card className="stat-card-shadow hidden md:block">
        <CardContent className="p-0">
          {filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <h3 className="text-lg font-medium text-foreground">
                No events found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your filters.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Registration</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      <p className="font-medium text-foreground">
                        {event.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {event.location}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p className="text-foreground">
                        {format(parseISO(event.date), "MMM d, yyyy")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {event.time}
                      </p>
                    </TableCell>

                    <TableCell>
                      <Badge variant="secondary">{event.type}</Badge>
                    </TableCell>

                    <TableCell>
                      <StatusBadge
                        status={event.registrationStatus}
                        type="registration"
                      />
                    </TableCell>

                    <TableCell>
                      <StatusBadge
                        status={event.paymentStatus}
                        type="payment"
                      />
                    </TableCell>

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleOpenView(event)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>

                          {event.ticketId && (
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Download Ticket
                            </DropdownMenuItem>
                          )}

                          {event.registrationStatus !== "Cancelled" && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleOpenCancel(event)}
                              >
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancel Registration
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Mobile View */}
      <div className="space-y-4 md:hidden">
        {filteredEvents.map((event) => (
          <Card key={event.id} className="stat-card-shadow">
            <CardHeader>
              <CardTitle>{event.name}</CardTitle>
              <CardDescription>{event.location}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground">
                {format(parseISO(event.date), "MMM d, yyyy")} · {event.time}
              </div>

              <div className="flex gap-2">
                <StatusBadge
                  status={event.registrationStatus}
                  type="registration"
                />
                <StatusBadge
                  status={event.paymentStatus}
                  type="payment"
                />
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenView(event)}
              >
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Cancel Dialog */}
      <DeleteConfirmDialog
        open={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
        onConfirm={handleConfirmCancel}
        title="Cancel Registration?"
        description={
          cancellingEvent
            ? `Are you sure you want to cancel your registration for "${cancellingEvent.name}"? This action cannot be undone.`
            : ""
        }
      />

      {/* Detail Dialog */}
      <EventDetailDialog
        open={isDetailDialogOpen}
        onOpenChange={setIsDetailDialogOpen}
        event={viewingEvent}
      />
    </div>
  );
}
