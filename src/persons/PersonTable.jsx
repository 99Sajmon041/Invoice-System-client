import React from "react";
import { Link } from "react-router-dom";

const PersonTable = ({
  label = "Počet osob:",
  items = [],
  deletePerson = () => {},
  canWrite = false,
  canDelete = false,
}) => {
  const showActions = canWrite || canDelete;

  return (
    <div>
      <p>
        {label} {items.length}
      </p>

      <table className="table table-bordered">
        <thead>
          <tr>
            <th style={{ width: 60 }}>#</th>
            <th>Jméno</th>
            {showActions && <th className="text-center" style={{ width: 260 }}>Akce</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => {
            const id = item._id ?? item.personId ?? item.id ?? idx + 1;
            return (
              <tr key={String(id)}>
                <td>{idx + 1}</td>
                <td>{item.name}</td>
                {showActions && (
                  <td>
                    <div className="d-flex justify-content-center gap-2">
                      <Link to={`/persons/show/${id}`} className="btn btn-sm btn-info">
                        Zobrazit
                      </Link>
                      {canWrite && (
                        <Link to={`/persons/edit/${id}`} className="btn btn-sm btn-warning">
                          Upravit
                        </Link>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => deletePerson(id)}
                          className="btn btn-sm btn-danger"
                        >
                          Odstranit
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}

          {!items.length && (
            <tr>
              <td colSpan={showActions ? 3 : 2} className="text-center text-muted">
                Žádné osoby
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {canWrite && (
        <Link to="/persons/create" className="btn btn-success">
          Nová osoba
        </Link>
      )}
    </div>
  );
};

export default PersonTable;
