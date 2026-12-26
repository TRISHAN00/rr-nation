import api from "@/lib/api";

export const getDashboardOverview = async () => {
  const { data } = await api.get("/admin/dashboard/overview");
  return data;
};

// Charts: monthly / yearly revenue (events, membership, shop), per-event
// revenue, membership status and pending requests.
export const getDashboardAnalytics = async (year) => {
  const { data } = await api.get("/admin/dashboard/analytics", { params: { year } });
  return data;
};

// Shop dashboard: sales, order status, payment methods, top products.
export const getShopAnalytics = async (year) => {
  const { data } = await api.get("/admin/dashboard/shop-analytics", { params: { year } });
  return data;
};

// Backward-compatible alias
export const getDashboardEventInfo = getDashboardOverview;

export const getDashboardEventById = async (eventId) => {
  const { data } = await api.get(`/admin/dashboard/overview/${eventId}`);
  return data;
};