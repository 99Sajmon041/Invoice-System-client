import React, { useEffect, useState } from "react";
import { apiGet, apiDelete } from "../utils/api";
import InvoiceTable from "./InvoiceTable";

import { useLocation, useNavigate, Link } from "react-router-dom";
import FlashMessage from "../components/FlashMessage";
import { useAuth } from "../auth/useAuth";

const initialQuery = { buyerId: "", sellerId: "", product: "", minPrice: "", maxPrice: "", limit: 20 };

export default function InvoiceIndex() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { canWrite, canDelete } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    const f = location.state?.flash;
    if (f) {
      setFlash(f);
      navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(t);
  }, [flash]);

  async function load(withQ = q) {
    try {
      setLoading(true); setError("");
      const isInt = (v) => /^\d+$/.test(String(v).trim());
      const data = await apiGet("/api/invoices", {
        buyerId: isInt(withQ.buyerId) ? Number(withQ.buyerId) : undefined,
        sellerId: isInt(withQ.sellerId) ? Number(withQ.sellerId) : undefined,
        product: withQ.product || undefined,
        minPrice: withQ.minPrice || undefined,
        maxPrice: withQ.maxPrice || undefined,
        limit: withQ.limit ? Number(withQ.limit) : undefined
      });
      setItems(data);
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  async function loadByIdentification(ico, kind, limit = 20) {
    try {
      setLoading(true); setError("");
      const data = await apiGet(`/api/identification/${ico}/${kind}`, { limit });
      setItems(data);
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const ico = sp.get("ico");
    const type = sp.get("type");
    const limit = Number(sp.get("limit") || 20);

    if (ico) {
      setQ(prev => ({ ...initialQuery, limit }));
      loadByIdentification(ico, type === "purchases" ? "purchases" : "sales", limit);
    } else {
      const fromurl = {
        buyerId: sp.get("buyerId") || "",
        sellerId: sp.get("sellerId") || "",
        product: sp.get("product") || "",
        minPrice: sp.get("minPrice") || "",
        maxPrice: sp.get("maxPrice") || "",
        limit
      };
      setQ(fromurl);
      load(fromurl);
    }
  }, [location.search]);
  
  const onSearch = (e) => { e.preventDefault(); load(q); };

  async function onDelete(id) {
    if (!canDelete) {
      setFlash({ theme: "danger", text: "Nemáš oprávnění mazat faktury." });
      return;
    }
    if (!confirm("Opravdu chcete smazat fakturu?")) return;

    try {
      await apiDelete(`/api/invoices/${id}`);
      setItems(prev => prev.filter(i => String(i._id ?? i.invoiceId) !== String(id)));
      setFlash({ theme: "success", text: "Faktura byla odstraněna." });
    } catch (e) {
      setFlash({ theme: "danger", text: e.message || "Smazání selhalo." });
    }
  }

  return (
    <div className="vstack gap-3">
      <div className="d-flex justify-content-between align-items-center">
        <h1>Faktury</h1>
        {canWrite && (
          <Link to="/invoices/create" className="btn btn-primary">
            Nová faktura
          </Link>
        )}
      </div>

      {flash && <FlashMessage theme={flash.theme} text={flash.text} />}

      <form className="row row-cols-lg-auto g-2 align-items-end" onSubmit={onSearch}>
        <div className="col">
          <label className="form-label">Kupující ID</label>
          <input type="number" min="1" step="1" className="form-control" value={q.buyerId} onChange={e=>setQ(s=>({...s, buyerId: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Prodávající ID</label>
          <input type="number" min="1" step="1" className="form-control" value={q.sellerId} onChange={e=>setQ(s=>({...s, sellerId: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Produkt</label>
          <input className="form-control" value={q.product} onChange={e=>setQ(s=>({...s, product: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Min cena</label>
          <input type="number" step="1" className="form-control" value={q.minPrice} onChange={e=>setQ(s=>({...s, minPrice: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Max cena</label>
          <input type="number" step="1" className="form-control" value={q.maxPrice} onChange={e=>setQ(s=>({...s, maxPrice: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Limit</label>
          <input type="number" min="1" className="form-control" value={q.limit} onChange={e=>setQ(s=>({...s, limit: e.target.value}))}/>
        </div>
        <div className="col">
          <button className="btn btn-outline-primary">Filtrovat</button>
        </div>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div>Načítám..</div>}

      <InvoiceTable
        label="Počet faktur: "
        loading={loading}
        items={items}
        onDelete={onDelete}
        canWrite={canWrite}
        canDelete={canDelete}
      />
    </div>
  );
}
