// src/invoices/InvoiceIndex.jsx
import React, { useEffect, useState } from "react";
import { apiGet, apiDelete } from "../utils/api";

const initialQuery = { buyerId: "", sellerId: "", product: "", minPrice: "", maxPrice: "", limit: 20 };

export default function InvoiceIndex() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setLoading(true); setError("");
      // apiGet umí query parametry (posíláme jen vyplněné)
      const data = await apiGet("/api/invoices", {
        buyerId: q.buyerId || undefined,
        sellerId: q.sellerId || undefined,
        product: q.product || undefined,
        minPrice: q.minPrice || undefined,
        maxPrice: q.maxPrice || undefined,
        limit: q.limit || undefined,
      });
      setItems(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []); // první načtení

  const onSearch = (e) => { e.preventDefault(); load(); };

  async function onDelete(id) {
    if (!confirm("Smazat fakturu?")) return;
    await apiDelete(`/api/invoices/${id}`);
    setItems(prev => prev.filter(i => i.invoiceId !== id));
  }

  return (
    <div className="vstack gap-3">
      <h1>Faktury</h1>

      <form className="row row-cols-lg-auto g-2 align-items-end" onSubmit={onSearch}>
        <div className="col">
          <label className="form-label">Kupující ID</label>
          <input className="form-control" value={q.buyerId} onChange={e=>setQ(s=>({...s, buyerId: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Prodávající ID</label>
          <input className="form-control" value={q.sellerId} onChange={e=>setQ(s=>({...s, sellerId: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Produkt</label>
          <input className="form-control" value={q.product} onChange={e=>setQ(s=>({...s, product: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Min cena</label>
          <input type="number" step="0.01" className="form-control" value={q.minPrice} onChange={e=>setQ(s=>({...s, minPrice: e.target.value}))}/>
        </div>
        <div className="col">
          <label className="form-label">Max cena</label>
          <input type="number" step="0.01" className="form-control" value={q.maxPrice} onChange={e=>setQ(s=>({...s, maxPrice: e.target.value}))}/>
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

      <div className="table-responzive">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th>#</th>
              <th>Vystaveno</th>
              <th>Splatnost</th>
              <th>Produkt</th>
              <th>Cena</th>
              <th>Prodávající</th>
              <th>Kupující</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.invoiceId}>
                <td>{i.invoiceNumber}</td>
                <td>{new Date(i.issued).toLocaleDateString()}</td>
                <td>{new Date(i.dueDate).toLocaleDateString()}</td>
                <td>{i.product}</td>
                <td>{i.price.toFixed?.(2) ?? i.price}</td>
                <td>{i.seller?.name}</td>
                <td>{i.buyer?.name}</td>
                <td className="text-end">
                  <button className="btn btn-outline-danger btn-sm" onClick={()=>onDelete(i.invoiceId)}>Smazat</button>
                </td>
              </tr>
            ))}
            {!loading && items.length === 0 && (
              <tr><td colSpan="8" className="text-muted">Žádné faktury.</td></tr>
            )}
          </tbody>
        </table>
      </div>  
    </div>
  );
}

