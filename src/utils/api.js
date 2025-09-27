const API_URL = "";

async function handleResponse(res, method = "GET") {
  if (res.ok) {
    if (res.status === 204 || method === "DELETE") return null;

    const ct = res.headers.get("content-type") || "";
    const text = await res.text();
    if (!text) return null;

    if (ct.includes("json")) {
      return JSON.parse(text);
    }
    return text;
  }

  let message = `HTTP ${res.status} ${res.statusText}`;
  let validation = null;

  try {
    const ct = res.headers.get("content-type") || "";
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (ct.includes("json") && data) {
      if (data.errors) {
        validation = data.errors;
        const flat = Object.values(validation).flat();
        if (flat.length) message = flat.join("\n");
      } else if (data.detail || data.title || data.message) {
        message = data.detail || data.title || data.message || message;
      }
    } else if (text) {
      message = text;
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
  const res = await fetch(apiUrl, requestOptions);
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
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const apiPut = (url, data) =>
  fetchData(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const apiDelete = (url) =>
  fetchData(url, { method: "DELETE" });
