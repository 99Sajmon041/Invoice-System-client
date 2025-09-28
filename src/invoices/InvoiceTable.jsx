import { Link } from "react-router-dom";

function formatDate(d) {
  if (!d) return "-";
  const dt = new Date(d);
  return isNaN(dt) ? String(d) : dt.toLocaleDateString("cs-CZ");
}

function formatPrice(p) {
  const n = Number(p);
  if (!Number.isFinite(n)) return p ?? "-";
  return n.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const InvoiceTable = ({
  label = "Počet faktur:",
  items = [],
  loading = false,
  onDelete = () => {},
  canWrite = false,
  canDelete = false,
}) => {
  const showActions = canWrite || canDelete;

  return (
    <div>
      <p>
        {label} {items.length}
      </p>

      <div className="table-responsive">
        <table className="table table-sm align-middle table-bordered">
          <thead>
            <tr>
              <th>#</th>
              <th>Vystaveno</th>
              <th>Splatnost</th>
              <th>Produkt</th>
              <th>Cena</th>
              <th>Prodávající</th>
              <th>Kupující</th>
              {showActions && <th className="text-center">Akce</th>}
            </tr>
          </thead>

          <tbody>
            {items.map((i, idx) => {
              const id = i._id ?? i.invoiceId ?? i.id ?? idx;
              return (
                <tr key={String(id)}>
                  <td>{i.invoiceNumber ?? id}</td>
                  <td>{formatDate(i.issued)}</td>
                  <td>{formatDate(i.dueDate)}</td>
                  <td>{i.product}</td>
                  <td>{formatPrice(i.price)}</td>
                  <td>{i.seller?.name ?? "-"}</td>
                  <td>{i.buyer?.name ?? "-"}</td>

                  {showActions && (
                    <td className="text-center">
                      <div className="d-flex justify-content-center gap-2">
                        <Link to={`/invoices/${id}`} className="btn btn-sm btn-info">
                          Zobrazit
                        </Link>

                        {canWrite && (
                          <Link to={`/invoices/edit/${id}`} className="btn btn-sm btn-warning">
                            Upravit
                          </Link>
                        )}

                        {canDelete && (
                          <button className="btn btn-sm btn-danger" onClick={() => onDelete(id)}>
                            Odstranit
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}

            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={showActions ? 8 : 7} className="text-muted text-center">
                  Žádné faktury
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {canWrite && (
        <Link to="/invoices/create" className="btn btn-success">
          Nová faktura
        </Link>
      )}
    </div>
  );
};

export default InvoiceTable;
