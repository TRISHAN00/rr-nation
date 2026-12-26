import api from "@/lib/api";

const BASE = "/auth/admin-access";
const unwrap = (res) => res?.data?.data ?? res?.data;

/** The signed-in admin's own access: { isSuperAdmin, permissions, roles }. */
export const getMyAdminAccess = async () => unwrap(await api.get(`${BASE}/me`));

// ---- Super admin only ----

/** { actions: [{key,label}], areas: [{key,label,group,description,actions}] } */
export const getPermissionCatalogue = async () => unwrap(await api.get(`${BASE}/permissions`));

export const getRoles = async () => unwrap(await api.get(`${BASE}/roles`)) || [];
export const createRole = async (payload) => unwrap(await api.post(`${BASE}/roles`, payload));
export const updateRole = async (id, payload) => unwrap(await api.patch(`${BASE}/roles/${id}`, payload));
export const deleteRole = async (id) => unwrap(await api.delete(`${BASE}/roles/${id}`));

export const getAdmins = async () => unwrap(await api.get(`${BASE}/admins`)) || [];
export const createAdmin = async (payload) => unwrap(await api.post(`${BASE}/admins`, payload));
export const updateAdmin = async (id, payload) => unwrap(await api.patch(`${BASE}/admins/${id}`, payload));

/** { items, total, page, limit, totalPages } */
export const getAuditLogs = async (params = {}) =>
  unwrap(await api.get(`${BASE}/audit-logs`, { params }));

export const errorText = (err, fallback = "Something went wrong") => {
  const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message;
  return Array.isArray(msg) ? msg.join(", ") : msg || fallback;
};
