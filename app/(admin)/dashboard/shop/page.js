"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { getShopAnalytics } from "@/services/admin/admin.overview.service";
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
} from "../_components/charts/Charts";

const STATUS_LABELS = {
  PENDING_PAYMENT: "Awaiting online payment",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};
const STATUS_ORDER = ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "PENDING_PAYMENT", "CANCELLED"];

const formatDate = (v) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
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

export default function ShopDashboardPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getShopAnalytics(year)
      .then((res) => active && setData(res?.data || null))
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load shop analytics"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [year]);

  const years = data?.years?.length ? data.years : [year];

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">Shop Dashboard</h1>
        <p className="text-sm text-muted-foreground">Sales, orders, payments and stock at a glance</p>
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

  if (loading || error || !data) {
    return (
      <div className="space-y-4">
        {header}
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">{error || "No data"}</p>
        )}
      </div>
    );
  }

  const monthly = data.monthly.map((m) => ({ label: MONTHS[m.month - 1], ...m }));
  const statusCounts = new Map(data.orderStatus.map((s) => [s.status, s.count]));
  const statusItems = STATUS_ORDER.filter((s) => statusCounts.has(s)).map((s) => ({
    label: STATUS_LABELS[s] || s,
    value: statusCounts.get(s),
  }));
  const methodItems = ["ONLINE", "COD"].map((m, i) => {
    const row = data.paymentMethods.find((r) => r.method === m);
    return { label: m === "COD" ? "Cash on Delivery" : "Online payment", value: row?.orders || 0, color: SERIES[i] };
  });
  const toShip = ["CONFIRMED", "PROCESSING"].reduce((s, k) => s + (statusCounts.get(k) || 0), 0);

  return (
    <div className="viz-root space-y-4">
      <VizStyles />
      {header}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Tile label={`Shop revenue ${data.year}`} value={formatTaka(data.yearRevenue)} hint="Paid online + COD collected" />
        <Tile label="Orders placed" value={formatCount(data.yearOrders)} hint="Excludes unpaid & cancelled" />
        <Tile label="Average order" value={formatTaka(data.averageOrderValue)} />
        <Tile label="To ship" value={formatCount(toShip)} hint="Confirmed or processing" />
        <Tile label="COD cash to collect" value={formatTaka(data.codCashPending)} hint="Cash on delivery not yet delivered" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={`Monthly sales, ${data.year}`}
          description="Revenue collected per month"
          table={{
            columns: ["Month", "Orders", "Revenue"],
            rows: monthly.map((m) => [m.label, formatCount(m.orders), formatTaka(m.revenue)]),
          }}
        >
          <StackedBarChart data={monthly} series={[{ key: "revenue", label: "Revenue", color: SERIES[2] }]} />
        </ChartCard>

        <ChartCard
          title="Payment method"
          description="Orders placed this year"
          table={{
            columns: ["Method", "Orders", "Collected", "Pending"],
            rows: ["ONLINE", "COD"].map((m) => {
              const r = data.paymentMethods.find((x) => x.method === m) || {};
              return [m === "COD" ? "Cash on Delivery" : "Online", formatCount(r.orders), formatTaka(r.collected), formatTaka(r.pending)];
            }),
          }}
        >
          <DonutChart items={methodItems} centerLabel="Orders" />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <ChartCard
          title="Orders by status"
          description={`${data.year}`}
          table={{ columns: ["Status", "Orders"], rows: statusItems.map((s) => [s.label, formatCount(s.value)]) }}
        >
          <HBarList items={statusItems} color={SERIES[0]} format={formatCount} empty="No orders this year" />
        </ChartCard>

        <ChartCard
          title="Top products"
          description="By units sold"
          table={{
            columns: ["Product", "Units", "Sales"],
            rows: data.topProducts.map((p) => [p.name, formatCount(p.quantity), formatTaka(p.amount)]),
          }}
        >
          <HBarList
            items={data.topProducts.map((p) => ({ label: p.name, value: p.quantity, sub: formatTaka(p.amount) }))}
            color={SERIES[2]}
            format={formatCount}
            empty="No products sold this year"
          />
        </ChartCard>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">Low stock</h3>
              <p className="text-xs text-muted-foreground">Active products with 5 or fewer left</p>
            </div>
            <Link href="/dashboard/products" className="text-xs font-semibold text-primary hover:underline">Products</Link>
          </div>
          {data.lowStock.length ? (
            <ul className="divide-y text-sm">
              {data.lowStock.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 py-2">
                  <span className="truncate text-foreground">{p.name}</span>
                  <span className={`shrink-0 tabular-nums font-semibold ${p.stockQuantity <= 0 ? "text-red-600" : "text-foreground"}`}>
                    {p.stockQuantity <= 0 ? "Out of stock" : `${p.stockQuantity} left`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">All products are well stocked</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-foreground">Recent orders</h3>
          <Link href="/dashboard/shop/orders" className="text-xs font-semibold text-primary hover:underline">All orders</Link>
        </div>
        {data.recentOrders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="text-left">
                  <th className="py-2 pr-3 font-medium">Order</th>
                  <th className="py-2 pr-3 font-medium">Customer</th>
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Payment</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((o) => (
                  <tr key={o.orderNumber} className="border-t">
                    <td className="py-2 pr-3">
                      <Link href={`/dashboard/shop/orders/${encodeURIComponent(o.orderNumber)}`} className="font-medium text-primary hover:underline">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="py-2 pr-3 text-foreground">{o.customerName || "-"}</td>
                    <td className="py-2 pr-3 text-muted-foreground">{formatDate(o.createdAt)}</td>
                    <td className="py-2 pr-3 text-muted-foreground">
                      {o.paymentMethod === "COD" ? "Cash on Delivery" : "Online"} · {String(o.paymentStatus || "").toLowerCase()}
                    </td>
                    <td className="py-2 pr-3 text-muted-foreground">{STATUS_LABELS[o.orderStatus] || o.orderStatus}</td>
                    <td className="py-2 text-right tabular-nums text-foreground">{formatTaka(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">No orders yet</p>
        )}
      </div>
    </div>
  );
}
