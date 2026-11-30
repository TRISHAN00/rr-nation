import api from "@/lib/api";

export const getOrganizerOrders = async (
  page = 1,
  limit = 10,
  searchQuery = "",
  eventId = "",
) => {
  const params = new URLSearchParams({
    page: String(page ?? 1),
    limit: String(limit ?? 10),
  });
  if (searchQuery) params.set("search", searchQuery);
  if (eventId) params.set("eventId", String(eventId));

  const { data } = await api.get(`/organizer/order-history?${params.toString()}`);
  return data;
};
