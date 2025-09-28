const API_URL = "";

function readAuth() {
  try {
    const a = JSON.parse(localStorage.getItem("auth") || "null");
    if (a && typeof a.token === "string") return a;
  } catch {  }
  return null;
}

function buildHeaders(base = {}, hasBody = false) {
  const auth = readAuth();
  const headers = {
    Accept: "application/json",
    ...(hasBody ? { "Content-Type": "application/json" } : {}),
    ...(base || {}),
  };
  if (auth?.token) headers.Authorization = `Bearer ${auth.token}`;
  return headers;
}

function extractProblemMessage(status, data) {
  if (!data) return `HTTP ${status}`;
  if (data.errors && typeof data.errors === "object") {
    const modelLevel = data.errors[""];
    const all = Object.values(data.errors).flat();
    const msgs = (modelLevel?.length ? modelLevel : all);
    if (msgs?.length) return msgs.join("\n");
  }
  return data.detail || data.title || data.message || `HTTP ${status}`;
}

async function handleResponse(res, method = "GET") {
  if (res.ok) {
    if (res.status === 204 || method === "DELETE") return null;

    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("json")) {
      const text = await res.text();
      return text || null;
    }
    return await res.json();
  }

  let validation = null;
  let message = `HTTP ${res.status} ${res.statusText}`;

  try {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("json")) {
      const data = await res.json();
      if (data?.errors) validation = data.errors;
      message = extractProblemMessage(res.status, data);
    } else {
      const text = await res.text();
      if (text) message = text;
    }
  } catch {
  }

  const err = new Error(message);
  err.status = res.status;
  if (validation) err.validation = validation;
  throw err;
}

async function fetchData(url, requestOptions = {}) {
  const apiUrl = `${API_URL}${url}`;
  const hasBody = !!requestOptions.body;
  const headers = buildHeaders(requestOptions.headers, hasBody);
  const res = await fetch(apiUrl, { ...requestOptions, headers });
  return handleResponse(res, requestOptions.method);
}

export const apiGet = (url, params) => {
  const filteredParams = Object.fromEntries(
    Object.entries(params || {}).filter(([_, value]) => value != null)
  );
  const qs =
    Object.keys(filteredParams).length > 0
      ? `?${new URLSearchParams(filteredParams).toString()}`
      : "";
  return fetchData(`${url}${qs}`, { method: "GET" });
};

export const apiPost = (url, data) =>
  fetchData(url, {
    method: "POST",
    body: data != null ? JSON.stringify(data) : undefined,
  });

export const apiPut = (url, data) =>
  fetchData(url, {
    method: "PUT",
    body: data != null ? JSON.stringify(data) : undefined,
  });

export const apiDelete = (url) =>
  fetchData(url, { method: "DELETE" });

export async function problemSummary(res) {
  let txt = `Chyba ${res.status}`;
  try {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("json")) {
      const data = await res.json();
      txt = extractProblemMessage(res.status, data);
    } else {
      const t = await res.text();
      if (t) txt = t;
    }
  } catch {  }
  return txt;
}
