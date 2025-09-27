import React from "react";

const fmtMoney = (v) =>
  typeof v === "number"
    ? v.toLocaleString("cs-CZ", { style: "currency", currency: "CZK" })
    : "-";

export default function InvoiceStatsCard({ stats, loading, error, onRetry }) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <h5 className="card-title m-0">Souhrn faktur</h5>
          <button className="btn btn-outline-secondary btn-sm" onClick={onRetry} disabled={loading}>
            Načíst znovu
          </button>
        </div>

        {error && <div className="alert alert-danger mb-3">{error}</div>}
        {loading && <div className="text-muted">Načítám…</div>}

        {!loading && !error && stats && (
          <div className="row text-center">
            <div className="col-md-4 mb-3">
              <div className="fw-semibold">Letos celkem</div>
              <div className="fs-5">{fmtMoney(stats.currentYearSum)}</div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="fw-semibold">Za celé období</div>
              <div className="fs-5">{fmtMoney(stats.allTimeSum)}</div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="fw-semibold">Počet faktur</div>
              <div className="fs-5">{stats.invoicesCount ?? "-"}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
