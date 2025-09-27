import { Link } from "react-router-dom";

const InvoiceTable = ({
  label = "Počet faktur:",
  items = [],
  loading = false,
  onDelete = () => {},
}) => {
  return (
    <div>
      <p>{label} {items.length}</p>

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
              <th>Akce</th>
            </tr>
          </thead>

          <tbody>
            {items.map((i) => (
              <tr key={i._id}>
                <td>{i.invoiceNumber}</td>
                <td>{new Date(i.issued).toLocaleDateString()}</td>
                <td>{new Date(i.dueDate).toLocaleDateString()}</td>
                <td>{i.product}</td>
                <td>{i.price?.toFixed ? i.price.toFixed(2) : i.price}</td>
                <td>{i.seller?.name}</td>
                <td>{i.buyer?.name}</td>
                <td className="text-end">
                  <div className="d-flex justify-content-center gap-2">

                    <Link to={`/invoices/${i._id}`} className="btn btn-sm btn-info">
                      Zobrazit
                    </Link>
                    <Link
                      to={`/invoices/edit/${i._id}`}
                      className="btn btn-sm btn-warning"
                    >
                      Upravit
                    </Link>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => onDelete(i._id)}
                    >
                      Odstranit
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={8} className="text-muted text-center">
                  Žádné faktury
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Link to="/invoices/create" className="btn btn-success">
        Nová faktura
      </Link>
    </div>
  );
};

export default InvoiceTable;
