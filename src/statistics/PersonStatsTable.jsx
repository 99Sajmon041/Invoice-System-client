import React, { useMemo } from "react";
import { Link } from "react-router-dom";

const fmtMoney = (v) =>
  typeof v === "number"
    ? v.toLocaleString("cs-CZ", { style: "currency", currency: "CZK" })
    : "-";

export default function PersonStatsTable({ rows, loading, error, onRetry }) {
  const sorted = useMemo(
    () => (rows ?? []).slice().sort((a, b) => b.revenue - a.revenue),
    [rows]
  );

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <h5 className="card-title m-0">Tržby podle osob</h5>
          <button className="btn btn-outline-secondary btn-sm" onClick={onRetry} disabled={loading}>
            Načíst znovu
          </button>
        </div>

        {error && <div className="alert alert-danger mb-3">{error}</div>}
        {loading && <div className="text-muted">Načítám…</div>}

        {!loading && !error && (
          <>
            <div className="mb-2 text-muted">Počet osob: {sorted.length}</div>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th style={{ width: 60 }}>#</th>
                    <th>Jméno</th>
                    <th className="text-end">Tržby</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((p, i) => (
                    <tr key={p.personId}>
                      <td>{i + 1}</td>
                      <td>
                        <Link className="btn btn-link p-0" to={`/persons/show/${p.personId}`}>
                          {p.personName}  
                        </Link>
                      </td>
                      <td className="text-end">{fmtMoney(p.revenue)}</td>
                    </tr>
                  ))}
                  {sorted.length === 0 && (
                    <tr>
                      <td colSpan={3} className="text-center text-muted">
                        Žádná data
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
