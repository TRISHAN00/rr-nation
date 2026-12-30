"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { getDashboardAnalytics } from "@/services/admin/admin.overview.service";
import {
  ChartCard,
  DonutChart,
  HBarList,
  MONTHS,
  SERIES,
  StackedBarChart,
  VizStyles,
  formatCount,
  formatTaka,
} from "../../charts/Charts";

const SOURCES = [
  { key: "events", label: "Events", color: SERIES[0] },
  { key: "membership", label: "Membership", color: SERIES[1] },
  { key: "shop", label: "Shop", color: SERIES[2] },
];

const formatDate = (v) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

function Tile({ label, value, hint }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums text-foreground">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function DashboardAnalytics() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getDashboardAnalytics(year)
      .then((res) => active && setData(res?.data || null))
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load analytics"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [year]);

  const years = data?.years?.length ? data.years : [year];

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground">Analytics</h2>
        <p className="text-xs text-muted-foreground">Revenue and activity across events, membership and shop</p>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        Year
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="h-9 rounded-md border bg-background px-2 text-sm text-foreground"
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </label>
    </div>
  );

  if (loading) {
    return (
      <section className="space-y-4">
        {header}
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="space-y-4">
        {header}
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          {error || "No analytics available"}
        </p>
      </section>
    );
  }

  const monthly = data.monthlyRevenue.map((m) => ({ label: MONTHS[m.month - 1], ...m }));
  const yearlyMap = new Map();
  for (const [key, list] of [["events", data.events.yearly], ["membership", data.membership.yearly], ["shop", data.shop.yearly]]) {
    for (const row of list || []) {
      const entry = yearlyMap.get(row.year) || { label: String(row.year), events: 0, membership: 0, shop: 0 };
      entry[key] = row.revenue;
      yearlyMap.set(row.year, entry);
    }
  }
  const yearly = [...yearlyMap.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);

  const ms = data.membership.status;
  const membershipStatus = [
    { label: "Approved", value: ms.approved, color: SERIES[0] },
    { label: "Paid, awaiting approval", value: ms.awaitingApproval, color: SERIES[1] },
    { label: "Not paid yet", value: ms.unpaid, color: SERIES[2] },
    { label: "Rejected", value: ms.rejected, color: SERIES[3] },
  ];
  const memberMonthly = data.membership.monthly.map((m) => ({ label: MONTHS[m.month - 1], paid: m.paid }));
  const participantsMonthly = data.events.monthly.map((m) => ({ label: MONTHS[m.month - 1], participants: m.participants }));

  return (
    <section className="space-y-4">
      <VizStyles />
      {header}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label={`Total revenue ${data.year}`} value={formatTaka(data.totals.revenue)} hint="Events + membership + shop" />
        <Tile label="Event revenue" value={formatTaka(data.totals.eventRevenue)} hint="Completed ticket payments" />
        <Tile label="Membership revenue" value={formatTaka(data.totals.membershipRevenue)} hint="Paid registration fees" />
        <Tile label="Shop revenue" value={formatTaka(data.totals.shopRevenue)} hint="Paid online + COD collected" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={`Monthly revenue, ${data.year}`}
          description="Stacked by source"
          legend={SOURCES}
          table={{
            columns: ["Month", "Events", "Membership", "Shop", "Total"],
            rows: monthly.map((m) => [m.label, formatTaka(m.events), formatTaka(m.membership), formatTaka(m.shop), formatTaka(m.events + m.membership + m.shop)]),
          }}
        >
          <StackedBarChart data={monthly} series={SOURCES} />
        </ChartCard>

        <ChartCard
          title="Yearly revenue"
          description="All years, by source"
          legend={SOURCES}
          table={{
            columns: ["Year", "Events", "Membership", "Shop"],
            rows: yearly.map((y) => [y.label, formatTaka(y.events), formatTaka(y.membership), formatTaka(y.shop)]),
          }}
        >
          <StackedBarChart data={yearly} series={SOURCES} height={260} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={`Event-wise revenue, ${data.year}`}
          description="After coupon discounts · participants"
          table={{
            columns: ["Event", "Participants", "Revenue"],
            rows: data.events.byEvent.map((e) => [e.name, formatCount(e.participants), formatTaka(e.revenue)]),
          }}
        >
          <HBarList
            color={SERIES[0]}
            items={data.events.byEvent.map((e) => ({ label: e.name, value: e.revenue, sub: `${formatCount(e.participants)} runners` }))}
            empty="No paid event registrations this year"
          />
        </ChartCard>

        <ChartCard
          title="Membership status"
          description="All members"
          table={{ columns: ["Status", "Members"], rows: membershipStatus.map((s) => [s.label, formatCount(s.value)]) }}
        >
          <DonutChart items={membershipStatus} centerLabel="Members" />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title={`New paid members per month, ${data.year}`}
          table={{ columns: ["Month", "Paid members"], rows: memberMonthly.map((m) => [m.label, formatCount(m.paid)]) }}
        >
          <StackedBarChart data={memberMonthly} series={[{ key: "paid", label: "Paid members", color: SERIES[1] }]} format={formatCount} />
        </ChartCard>

        <ChartCard
          title={`Event participants per month, ${data.year}`}
          table={{ columns: ["Month", "Participants"], rows: participantsMonthly.map((m) => [m.label, formatCount(m.participants)]) }}
        >
          <StackedBarChart data={participantsMonthly} series={[{ key: "participants", label: "Participants", color: SERIES[0] }]} format={formatCount} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">Membership requests waiting</h3>
              <p className="text-xs text-muted-foreground">
                {formatCount(ms.awaitingApproval)} paid and waiting for approval
              </p>
            </div>
            <Link href="/dashboard/members" className="text-xs font-semibold text-primary hover:underline">Review all</Link>
          </div>
          {data.membership.pendingRequests.length ? (
            <ul className="divide-y text-sm">
              {data.membership.pendingRequests.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{m.name || m.email || `Member #${m.id}`}</p>
                    <p className="truncate text-xs text-muted-foreground">{[m.phone, m.memberType].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDate(m.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">No pending requests</p>
          )}
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">Recent event registrations</h3>
              <p className="text-xs text-muted-foreground">
                {data.events.registrationStatus.map((s) => `${formatCount(s.count)} ${s.status}`).join(" · ") || "No registrations yet"}
              </p>
            </div>
            <Link href="/dashboard/registrations" className="text-xs font-semibold text-primary hover:underline">View all</Link>
          </div>
          {data.events.recentRegistrations.length ? (
            <ul className="divide-y text-sm">
              {data.events.recentRegistrations.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{o.customerName || `Order #${o.id}`}</p>
                    <p className="text-xs capitalize text-muted-foreground">{o.status} · {formatTaka(o.totalAmount)}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDate(o.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">No registrations yet</p>
          )}
        </div>
      </div>
    </section>
  );
}
