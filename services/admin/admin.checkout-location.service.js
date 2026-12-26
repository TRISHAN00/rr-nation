import api from "@/lib/api";

// The backend (e-commerce checkout/admin) only lists and adds locations:
// there are no update, delete or enable/disable endpoints, so none are
// called here. The Locations page itself shows the static Bangladesh data
// (data/bangladeshLocations) and makes no API calls.

// ── Divisions ──
export const getDivisions = async () => {
  const { data } = await api.get("/e-commerce/checkout/admin/divisions");
  return data;
};

export const createDivision = async (payload) => {
  const { data } = await api.post("/e-commerce/checkout/admin/divisions", payload);
  return data;
};

// ── Districts ──
export const getDistrictsByDivision = async (divisionId) => {
  const { data } = await api.get(`/e-commerce/checkout/admin/districts/${divisionId}`);
  return data;
};

export const createDistrict = async (payload) => {
  const { data } = await api.post("/e-commerce/checkout/admin/districts", payload);
  return data;
};

// ── Cities ──
export const getCitiesByDistrict = async (districtId) => {
  const { data } = await api.get(`/e-commerce/checkout/admin/cities/${districtId}`);
  return data;
};

export const createCity = async (payload) => {
  const { data } = await api.post("/e-commerce/checkout/admin/cities", payload);
  return data;
};
