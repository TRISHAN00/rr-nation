"use client";

import { StatCard } from "@/app/(admin)/dashboard/_components/StatCard";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import HeaderPageOrg from "../_components/HeaderPageOrg";
import { useDashboardOrganizerEvents } from "../context/OrganizerEventContext";
import { getOrganizerOrders } from "../services/organizer.order.service";

const formatEventDate = (value) => {
  if (!value) return "Date to be announced";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
};

export default function OrganizerDashboard() {
  const { events = [], totalItems, loading } = useDashboardOrganizerEvents();
  const [registrationCount, setRegistrationCount] = useState(0);

  useEffect(() => {
    let active = true;
    getOrganizerOrders(1, 1)
      .then((res) => {
        if (active) setRegistrationCount(Number(res?.data?.count) || 0);
      })
      .catch(() => {
        if (active) setRegistrationCount(0);
      });
    return () => {
      active = false;
    };
  }, []);

  const upcomingCount = events.filter(
    (event) => String(event.eventStage || "").toLowerCase() === "upcoming",
  ).length;
  const completedCount = events.filter((event) =>
    ["completed", "successful"].includes(String(event.eventStage || "").toLowerCase()),
  ).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <HeaderPageOrg
        title="Organizer Dashboard"
        desc="Manage your events, participants, registrations, and event activities."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Events"
          value={loading ? "…" : String(totalItems || events.length)}
          change="Across your events"
          changeType="neutral"
          icon={<Calendar className="h-5 w-5" />}
        />
        <StatCard
          title="Upcoming Events"
          value={loading ? "…" : String(upcomingCount)}
          change="On the current page"
          changeType="positive"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          title="Completed Events"
          value={loading ? "…" : String(completedCount)}
          change="On the current page"
          changeType="neutral"
          icon={<Trophy className="h-5 w-5" />}
        />
        <StatCard
          title="Registrations"
          value={String(registrationCount)}
          change="All order history"
          changeType="positive"
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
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
          {events.length === 0 ? (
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
                    className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex flex-col gap-1">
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
