import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { apiGet, apiDelete } from "../utils/api";
import dateString from "../utils/dateStringFormatter";
import { useAuth } from "../auth/useAuth";

function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canWrite, canDelete } = useAuth();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const sellerId =
    invoice?.sellerId ??
    invoice?.seller?.personId ??
    invoice?.seller?._id ??
    null;

  const buyerId =
    invoice?.buyerId ??
    invoice?.buyer?.personId ??
    invoice?.buyer?._id ??
    null;

  useEffect(() => {
    let alive = true;
    setError("");
    setLoading(true);

    apiGet(`/api/invoices/${id}`)
      .then((data) => {
        if (!alive) return;
        setInvoice(data);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e.message || "Nepodařilo se načíst fakturu.");
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!canDelete) return;
    if (!confirm("Opravdu smazat tuto fakturu?")) return;
    try {
      await apiDelete(`/api/invoices/${id}`);
      navigate("/invoices", {
        state: { flash: { theme: "success", text: "Faktura byla smazána." } },
      });
    } catch (e) {
      setError(e.message || "Smazání selhalo.");
    }
  }

  if (loading) return <div>Načítám…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!invoice) return <div className="alert alert-warning">Faktura nenalezena</div>;

  return (
    <div className="vstack gap-3">
      <div className="d-flex align-items-center justify-content-between">
        <h1>Detail faktury #{invoice.invoiceNumber ?? invoice._id}</h1>
        <div className="d-flex gap-2">
          <Link to="/invoices" className="btn btn-outline-secondary btn-sm">
            Zpět na seznam
          </Link>
          {canWrite && (
            <Link to={`/invoices/edit/${id}`} className="btn btn-primary btn-sm">
              Upravit
            </Link>
          )}
          {canDelete && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
              Smazat
            </button>
          )}
        </div>
      </div>

      <div className="vstack gap-4">
        <div className="table-responsive">
          <h5 className="mb-3">Detaily faktury</h5>
          <table className="table table-sm table-bordered">
            <tbody>
              <tr>
                <th style={{ width: 180 }}>Číslo faktury</th>
                <td>{invoice.invoiceNumber}</td>
              </tr>
              <tr>
                <th>Vystaveno</th>
                <td>{dateString(invoice.issued, true)}</td>
              </tr>
              {invoice.dueDate && (
                <tr>
                  <th>Splatnost</th>
                  <td>{dateString(invoice.dueDate, true)}</td>
                </tr>
              )}
              <tr>
                <th>Produkt</th>
                <td>{invoice.product}</td>
              </tr>
              <tr>
                <th>Cena</th>
                <td>
                  {(invoice.price ?? 0).toLocaleString("cs-CZ", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  Kč
                </td>
              </tr>
              <tr>
                <th>Poznámka</th>
                <td>
                  {invoice.note || <span className="text-muted">(bez poznámky)</span>}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="row g-4">
          <div className="col-md-6">
            <h5 className="mb-3">Prodávající</h5>
            <div className="table-responsive">
              <table className="table table-sm table-bordered">
                <tbody>
                  {invoice.seller ? (
                    <>
                      <tr><th>Jméno</th><td>{invoice.seller.name}</td></tr>
                      <tr><th>IČO</th><td>{invoice.seller.identificationNumber}</td></tr>
                      <tr><th>DIČ</th><td>{invoice.seller.taxNumber}</td></tr>
                      <tr><th>E-mail</th><td>{invoice.seller.mail}</td></tr>
                      <tr><th>Telefon</th><td>{invoice.seller.telephone}</td></tr>
                      <tr>
                        <th>Adresa</th>
                        <td>
                          {`${invoice.seller.street ?? ""}${invoice.seller.street ? ", " : ""}${invoice.seller.city ?? ""} ${invoice.seller.zip ?? ""}`}
                        </td>
                      </tr>
                    </>
                  ) : (
                    <>
                      <tr><th>ID</th><td>{sellerId ?? <span className="text-muted">(neznámé)</span>}</td></tr>
                      {sellerId && (
                        <tr>
                          <th>Detail</th>
                          <td>
                            <Link to={`/persons/show/${sellerId}`}>Zobrazit osobu</Link>
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-md-6">
            <h5 className="mb-3">Kupující</h5>
            <div className="table-responsive">
              <table className="table table-sm table-bordered">
                <tbody>
                  {invoice.buyer ? (
                    <>
                      <tr><th>Jméno</th><td>{invoice.buyer.name}</td></tr>
                      <tr><th>IČO</th><td>{invoice.buyer.identificationNumber}</td></tr>
                      <tr><th>DIČ</th><td>{invoice.buyer.taxNumber}</td></tr>
                      <tr><th>E-mail</th><td>{invoice.buyer.mail}</td></tr>
                      <tr><th>Telefon</th><td>{invoice.buyer.telephone}</td></tr>
                      <tr>
                        <th>Adresa</th>
                        <td>
                          {`${invoice.buyer.street ?? ""}${invoice.buyer.street ? ", " : ""}${invoice.buyer.city ?? ""} ${invoice.buyer.zip ?? ""}`}
                        </td>
                      </tr>
                    </>
                  ) : (
                    <>
                      <tr><th>ID</th><td>{buyerId ?? <span className="text-muted">(neznámé)</span>}</td></tr>
                      {buyerId && (
                        <tr>
                          <th>Detail</th>
                          <td>
                            <Link to={`/persons/show/${buyerId}`}>Zobrazit osobu</Link>
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default InvoiceDetail;
