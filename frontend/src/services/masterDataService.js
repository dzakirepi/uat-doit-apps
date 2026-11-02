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

// ===== Master Customer =====
export const customerService = {
  list: (params) => request("GET", "/customers", { params }),
  options: () => request("GET", "/customers/options"),
  create: (payload) => request("POST", "/customers", { body: payload }),
  update: (id, payload) => request("PUT", `/customers/${id}`, { body: payload }),
  setStatus: (id, isActive) =>
    request("PATCH", `/customers/${id}/status`, { body: { is_active: isActive } }),
  remove: (id) => request("DELETE", `/customers/${id}`),
};

// ===== Master Project =====
export const projectService = {
  list: (params) => request("GET", "/projects", { params }),
  options: (customerId) =>
    request("GET", "/projects/options", { params: { customer_id: customerId } }),
  create: (payload) => request("POST", "/projects", { body: payload }),
  update: (id, payload) => request("PUT", `/projects/${id}`, { body: payload }),
  setStatus: (id, isActive) =>
    request("PATCH", `/projects/${id}/status`, { body: { is_active: isActive } }),
  remove: (id) => request("DELETE", `/projects/${id}`),
};

// ===== Master Module =====
export const moduleService = {
  list: (params) => request("GET", "/modules", { params }),
  create: (payload) => request("POST", "/modules", { body: payload }),
  update: (id, payload) => request("PUT", `/modules/${id}`, { body: payload }),
  setStatus: (id, isActive) =>
    request("PATCH", `/modules/${id}/status`, { body: { is_active: isActive } }),
  remove: (id) => request("DELETE", `/modules/${id}`),
};

// ===== Master Employee =====
export const employeeService = {
  list: (params) => request("GET", "/employees", { params }),
  create: (payload) => request("POST", "/employees", { body: payload }),
  update: (id, payload) => request("PUT", `/employees/${id}`, { body: payload }),
  setStatus: (id, isActive) =>
    request("PATCH", `/employees/${id}/status`, { body: { is_active: isActive } }),
  remove: (id) => request("DELETE", `/employees/${id}`),
};

// ===== Master Test Scenario: Feature =====
export const featureService = {
  list: (params) => request("GET", "/features", { params }),
  options: () => request("GET", "/features/options"),
  create: (payload) => request("POST", "/features", { body: payload }),
  update: (id, payload) => request("PUT", `/features/${id}`, { body: payload }),
  setStatus: (id, isActive) =>
    request("PATCH", `/features/${id}/status`, { body: { is_active: isActive } }),
  remove: (id) => request("DELETE", `/features/${id}`),
};

// ===== Master Test Scenario: Scenario =====
export const scenarioService = {
  list: (params) => request("GET", "/scenarios", { params }),
  options: () => request("GET", "/scenarios/options"),
  create: (payload) => request("POST", "/scenarios", { body: payload }),
  update: (id, payload) => request("PUT", `/scenarios/${id}`, { body: payload }),
  setStatus: (id, isActive) =>
    request("PATCH", `/scenarios/${id}/status`, { body: { is_active: isActive } }),
  remove: (id) => request("DELETE", `/scenarios/${id}`),
};

// ===== Master Test Scenario: Steps =====
export const stepService = {
  list: (scenarioId) => request("GET", `/scenarios/${scenarioId}/steps`),
  create: (scenarioId, payload) =>
    request("POST", `/scenarios/${scenarioId}/steps`, { body: payload }),
  reorder: (scenarioId, stepIds) =>
    request("PUT", `/scenarios/${scenarioId}/steps/order`, { body: { step_ids: stepIds } }),
  update: (id, payload) => request("PUT", `/steps/${id}`, { body: payload }),
  remove: (id) => request("DELETE", `/steps/${id}`),
};