import { useEffect, useMemo, useState } from "react";

function readAuth() {
  try { return JSON.parse(localStorage.getItem("auth") || "null"); }
  catch { return null; }
}

export function notifyAuthChanged() {
  window.dispatchEvent(new Event("auth-changed"));
}

export function useAuth() {
  const [auth, setAuth] = useState(() => readAuth());

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "auth") setAuth(readAuth());
    };
    const onAuthChanged = () => setAuth(readAuth());

    window.addEventListener("storage", onStorage);
    window.addEventListener("auth-changed", onAuthChanged);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("auth-changed", onAuthChanged);
    };
  }, []);

  const roles = auth?.roles ?? [];
  const canWrite = roles.includes("Admin") || roles.includes("Client");
  const canDelete = roles.includes("Admin");

  return useMemo(() => ({
    user: auth ? { email: auth.email, roles } : null,
    token: auth?.token ?? null,
    isAuthenticated: !!auth,
    canWrite,
    canDelete,
  }), [auth, roles, canWrite, canDelete]);
}
