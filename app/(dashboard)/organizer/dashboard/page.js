"use client";

import { StatCard } from "@/app/(admin)/dashboard/_components/StatCard";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  ArrowUpRight,
  Calendar,
  ClipboardList,
  Clock,
  CreditCard,
  Loader2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import HeaderPageOrg from "../_components/HeaderPageOrg";
import { useDashboardOrganizerEvents } from "../context/OrganizerEventContext";
import { getOrganizerDashboardOverview } from "../services/organizer.dashboard.service";

const formatEventDate = (value) => {
  if (!value) return "Date to be announced";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
};

export default function OrganizerDashboard() {
  const { events = [], loading: eventsLoading } = useDashboardOrganizerEvents();
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setOverviewLoading(true);
        const res = await getOrganizerDashboardOverview();
        if (active) setOverview(res?.data || null);
      } catch (error) {
        if (!active) return;
        console.error("Failed to load organizer overview", error);
        toast.error(
          error?.response?.data?.message ||
            error?.response?.data?.error ||
            "Failed to load dashboard overview",
        );
      } finally {
        if (active) setOverviewLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      title: "Total Active Events",
      value: Number(overview?.totalActiveEvents || 0).toLocaleString(),
      change: "Currently active events",
      icon: <Calendar className="h-5 w-5" />,
    },
    {
      title: "Total Orders",
      value: Number(overview?.totalOrders || 0).toLocaleString(),
      change: "All organizer orders",
      icon: <ClipboardList className="h-5 w-5" />,
    },
    {
      title: "Total Registrations",
      value: Number(overview?.totalRegistrations || 0).toLocaleString(),
      change: "All event registrations",
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Total Revenue",
      value: formatCurrency(overview?.totalRevenue),
      change: "Gross organizer revenue",
      icon: <CreditCard className="h-5 w-5" />,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <HeaderPageOrg
        title="Organizer Dashboard"
        desc="Manage your events, participants, registrations, and event activities."
      />

      {overviewLoading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              value={item.value}
              change={item.change}
              changeType="neutral"
              icon={item.icon}
            />
          ))}
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="font-display text-lg">Recent Events</CardTitle>
            <CardDescription>Manage your upcoming and past events</CardDescription>
          </div>
          <Button variant="outline" size="sm" className="gap-1" asChild>
            <Link href="/organizer/events">
              View All
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {eventsLoading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : events.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No events yet. Create your first event to get started.
            </p>
          ) : (
            <div className="space-y-4">
              {events.slice(0, 5).map((event) => {
                const stage = event.eventStage || "upcoming";
                return (
                  <Link
                    key={event.id}
                    href={`/organizer/events/${event.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="font-medium text-card-foreground">
                        {event.name || "Untitled event"}
                      </span>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {formatEventDate(event.date || event.eventDate || event.startDate)}
                      </div>
                    </div>
                    <Badge
                      variant={stage === "upcoming" ? "default" : "secondary"}
                      className={
                        stage === "upcoming" ? "bg-primary text-primary-foreground" : ""
                      }
                    >
                      {stage}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
