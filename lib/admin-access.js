// Admin role-based access control (RBAC), frontend side.
//
// The backend is the source of truth: it refuses any API call an admin may
// not make (see libs/common/src/constants/admin-access.ts there). This file
// only decides what the dashboard shows. Permission keys are
// "<area>.<action>", e.g. "products.delete". Admins get them from roles;
// super admins have all of them and also manage admins and roles.

export const ALL = "*"; // marker for "super admin" in route rules

// Mirrors the backend catalogue; the roles editor loads the live one from
// GET /auth/admin-access/permissions.
export const PERMISSION_ACTIONS = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "update", label: "Edit" },
  { key: "delete", label: "Delete" },
];

const CRUD = ["view", "create", "update", "delete"];

export const PERMISSION_AREAS = [
  { key: "dashboard", label: "Dashboard", group: "General", actions: ["view"] },
  { key: "users", label: "Customers", group: "General", actions: ["view"] },
  { key: "members", label: "Members", group: "Membership", actions: ["view", "update"] },
  { key: "member_coupons", label: "Member coupons", group: "Membership", actions: CRUD },
  { key: "events", label: "Events", group: "Events", actions: CRUD },
  { key: "event_coupons", label: "Event coupons", group: "Events", actions: CRUD },
  { key: "registrations", label: "Registrations", group: "Events", actions: ["view", "update"] },
  { key: "organizers", label: "Organizers", group: "Events", actions: ["view", "update"] },
  { key: "shop_reports", label: "Shop dashboard", group: "Shop", actions: ["view"] },
  { key: "products", label: "Products", group: "Shop", actions: CRUD },
  { key: "product_reviews", label: "Reviews and questions", group: "Shop", actions: ["view", "update"] },
  { key: "orders", label: "Orders", group: "Shop", actions: ["view", "update"] },
  { key: "categories", label: "Categories", group: "Shop", actions: CRUD },
  { key: "brands", label: "Brands", group: "Shop", actions: CRUD },
  { key: "coupons", label: "Shop coupons", group: "Shop", actions: CRUD },
  { key: "delivery_options", label: "Delivery info", group: "Shop", actions: CRUD },
  { key: "shipping", label: "Shipping methods", group: "Shop", actions: CRUD },
  { key: "locations", label: "Locations", group: "Shop", actions: ["view", "create"] },
];

export const permissionKey = (area, action) => `${area}.${action}`;

export const ALL_PERMISSION_KEYS = PERMISSION_AREAS.flatMap((a) =>
  a.actions.map((action) => permissionKey(a.key, action)),
);

/** Known keys only, in catalogue order, with "view" added wherever another action of that area is given. */
export const normalizePermissions = (keys = [], areas = PERMISSION_AREAS) => {
  const known = areas.flatMap((a) => a.actions.map((action) => permissionKey(a.key, action)));
  const set = new Set(keys.filter((k) => known.includes(k)));
  for (const a of areas) {
    if (a.actions.some((action) => action !== "view" && set.has(permissionKey(a.key, action)))) {
      set.add(permissionKey(a.key, "view"));
    }
  }
  return known.filter((k) => set.has(k));
};

export const FULL_ACCESS = Object.freeze({ isSuperAdmin: true, permissions: ALL_PERMISSION_KEYS, roles: [] });
export const NO_ACCESS = Object.freeze({ isSuperAdmin: false, permissions: [], roles: [] });

/** { isSuperAdmin, permissions, roles } for an admin user, from `adminAccess` (/auth/admin-access/me). */
export const getAdminAccess = (user) => {
  const a = user?.adminAccess;
  if (!a || typeof a !== "object") return NO_ACCESS;
  return {
    isSuperAdmin: Boolean(a.isSuperAdmin),
    permissions: normalizePermissions(Array.isArray(a.permissions) ? a.permissions : []),
    roles: Array.isArray(a.roles) ? a.roles : [],
  };
};

export const hasAnyAccess = (access) => Boolean(access?.isSuperAdmin || access?.permissions?.length);

/** May this admin do at least one of these? ("*" = super admin only) */
export const canAny = (access, ...keys) => {
  if (access?.isSuperAdmin) return true;
  return keys.some((k) => k !== ALL && access?.permissions?.includes(k));
};

export const can = (access, key) => canAny(access, key);

// ------------------------------------------------------------ pages

// First match wins. A path matches itself and its sub-pages
// ("/dashboard/events" does not match "/dashboard/events-list").
const PATH_RULES = [
  ["/dashboard/profile", null], // always open
  ["/dashboard/admins", [ALL]],
  ["/dashboard/roles", [ALL]],
  ["/dashboard/audit-log", [ALL]],
  ["/dashboard/users", ["users.view"]],
  ["/dashboard/members/coupons", ["member_coupons.view"]],
  ["/dashboard/members", ["members.view"]],
  ["/dashboard/organizer", ["organizers.view"]],
  ["/dashboard/events/create", ["events.create"]],
  ["/dashboard/events/edit", ["events.update"]],
  ["/dashboard/events", ["events.view"]],
  ["/dashboard/registrations", ["registrations.view"]],
  ["/dashboard/shop/orders", ["orders.view"]],
  ["/dashboard/shop/coupons", ["coupons.view"]],
  ["/dashboard/shop/locations", ["locations.view"]],
  ["/dashboard/shop/shipping-methods", ["shipping.view"]],
  ["/dashboard/shop", ["shop_reports.view"]],
  ["/dashboard/products", ["products.view"]],
  ["/dashboard/categories", ["categories.view"]],
  ["/dashboard/brands", ["brands.view"]],
  ["/dashboard/delivery-options", ["delivery_options.view"]],
];

const matches = (path, prefix) => path === prefix || path.startsWith(`${prefix}/`);

/** Permissions (any of) a dashboard path needs; null = open. Unlisted pages (demo pages) are super admin only. */
export const pathRequirement = (pathname = "") => {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/dashboard") return ["dashboard.view"];
  const rule = PATH_RULES.find(([prefix]) => matches(path, prefix));
  return rule ? rule[1] : [ALL];
};

export const canAccessPath = (access, pathname) => {
  const need = pathRequirement(pathname);
  return need === null || canAny(access, ...need);
};

// Landing pages, in sidebar order.
const LANDING = [
  "/dashboard",
  "/dashboard/users",
  "/dashboard/members",
  "/dashboard/members/coupons",
  "/dashboard/organizer",
  "/dashboard/events",
  "/dashboard/registrations",
  "/dashboard/shop",
  "/dashboard/products",
  "/dashboard/shop/orders",
  "/dashboard/categories",
  "/dashboard/brands",
  "/dashboard/delivery-options",
  "/dashboard/shop/shipping-methods",
  "/dashboard/shop/coupons",
  "/dashboard/shop/locations",
];

/** Where to send an admin who can't open the page they asked for. */
export const firstAllowedPath = (access) =>
  LANDING.find((p) => canAccessPath(access, p)) || "/dashboard/profile";
