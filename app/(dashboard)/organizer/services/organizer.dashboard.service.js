import api from "@/lib/api";

export const getOrganizerDashboardOverview = async () => {
  const { data } = await api.get("/organizer/dashboard/overview");
  return data;
};

export const getOrganizerDashboardOverviewByEventId = async (eventId) => {
  const { data } = await api.get(`/organizer/dashboard/overview/${eventId}`);
  return data;
};
