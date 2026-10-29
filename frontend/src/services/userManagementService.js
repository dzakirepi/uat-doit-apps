const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:2766/api").replace(/\/$/, "");

async function request(method, path, { params, body } = {}) {
  let url = BASE_URL + path;

  if (params) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, v);
    });
    const s = qs.toString();
    if (s) url += "?" + s;
  }

  const res = await fetch(url, {
    method,
    credentials: "include", // kirim cookie uat_token
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    // respons tanpa body
  }

  if (!res.ok) {
    throw new Error(json?.message || json?.error || `Request gagal (${res.status})`);
  }
  return json?.data;
}

export const errorMessage = (err) => err?.message || "Terjadi kesalahan";

// ===== Master User: tab User =====
export const userService = {
  list: (params) => request("GET", "/users", { params }),
  get: (id) => request("GET", `/users/${id}`),
  availableEmployees: () => request("GET", "/users/available-employees"),
  create: (payload) => request("POST", "/users", { body: payload }),
  update: (id, payload) => request("PUT", `/users/${id}`, { body: payload }),
  setStatus: (id, isActive) =>
    request("PATCH", `/users/${id}/status`, { body: { is_active: isActive } }),
  resetPassword: (id, newPassword) =>
    request("POST", `/users/${id}/reset-password`, { body: { new_password: newPassword } }),
};

// ===== Master User: tab Role =====
export const roleService = {
  list: (onlyActive = false) =>
    request("GET", "/roles", { params: onlyActive ? { active: "true" } : undefined }),
  create: (payload) => request("POST", "/roles", { body: payload }),
  update: (id, payload) => request("PUT", `/roles/${id}`, { body: payload }),
  remove: (id) => request("DELETE", `/roles/${id}`),
};

// ===== User Privilege =====
export const privilegeService = {
  get: (roleId) => request("GET", `/roles/${roleId}/permissions`),
  save: (roleId, permissions) =>
    request("PUT", `/roles/${roleId}/permissions`, { body: { permissions } }),
};