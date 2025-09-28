import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { apiGet, apiDelete } from "../utils/api";
import { useAuth } from "../auth/useAuth";
import { countryLabel } from "./Country";

const PersonDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canWrite, canDelete } = useAuth();

  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setError("");
    setLoading(true);

    apiGet("/api/persons/" + id)
      .then((data) => {
        if (!alive) return;
        setPerson(data);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e.message || "Nepodařilo se načíst osobu.");
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => { alive = false; };
  }, [id]);

  const pid = person?.personId ?? person?._id ?? id;

  async function handleDelete() {
    if (!canDelete) return;
    if (!confirm("Opravdu chcete smazat tuto osobu?")) return;
    try {
      await apiDelete(`/api/persons/${pid}`);
      navigate("/persons", {
        state: { flash: { theme: "success", text: "Osoba byla odstraněna." } },
      });
    } catch (e) {
      setError(e.message || "Smazání selhalo.");
    }
  }

  if (loading) return <div>Načítám…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!person) return <div className="alert alert-warning">Osoba nenalezena</div>;

  const country = countryLabel?.(person.country);

  return (
    <div className="vstack gap-3">
      <div className="d-flex align-items-center justify-content-between">
        <h1>Detail osoby</h1>
        <div className="d-flex gap-2">
          <Link to="/persons" className="btn btn-outline-secondary btn-sm">Zpět na seznam</Link>
          {canWrite && (
            <Link to={`/persons/edit/${pid}`} className="btn btn-primary btn-sm">Upravit</Link>
          )}
          {canDelete && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>Smazat</button>
          )}
        </div>
      </div>

      <h3 className="text-center">
        {person.name} {person.identificationNumber ? `(${person.identificationNumber})` : ""}
      </h3>

      <div className="table-responsive">
        <table className="table table-sm table-bordered">
          <tbody>
            <tr>
              <th style={{ width: 200 }}>DIČ:</th>
              <td>{person.taxNumber || <span className="text-muted">(neuvedeno)</span>}</td>
            </tr>
            <tr>
              <th>Bankovní účet:</th>
              <td>
                {person.accountNumber && person.bankCode
                  ? `${person.accountNumber}`
                  : <span className="text-muted">(neuvedeno)</span>}
                {person.iban ? ` (${person.iban})` : ""}
              </td>
            </tr>
            <tr>
              <th>Tel.:</th>
              <td>{person.telephone || <span className="text-muted">(neuvedeno)</span>}</td>
            </tr>
            <tr>
              <th>Mail:</th>
              <td>{person.mail || <span className="text-muted">(neuvedeno)</span>}</td>
            </tr>
            <tr>
              <th>Sídlo:</th>
              <td>
                {person.street || person.city || person.zip || person.country
                  ? `${person.street ?? ""}${person.street ? ", " : ""}${person.city ?? ""}${person.zip ? " " + person.zip : ""}${(person.country ?? "").toString() ? ", " + countryLabel(person.country) : ""}`
                  : <span className="text-muted">(neuvedeno)</span>}
              </td>
            </tr>
            <tr>
              <th>Poznámka:</th>
              <td>{person.note || <span className="text-muted">(bez poznámky)</span>}</td>
            </tr>
            <tr>
              <th>Akce</th>
              <td>
                <div className="d-flex justify-content-center gap-2">
                  <Link
                    to={`/invoices?ico=${person.identificationNumber}&type=sales`}
                    className="btn btn-primary btn-sm"
                  >
                    Vypsat vystavené faktury
                  </Link>
                  <Link
                    to={`/invoices?ico=${person.identificationNumber}&type=purchases`}
                    className="btn btn-primary btn-sm"
                  >
                    Vypsat přijaté faktury
                  </Link>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PersonDetail;
