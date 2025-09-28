import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import FlashMessage from "../components/FlashMessage";
import { apiDelete, apiGet } from "../utils/api";
import { useAuth } from "../auth/useAuth";

import PersonTable from "./PersonTable";

const PersonIndex = () => {
  const [persons, setPersons] = useState([]);
  const { canWrite, canDelete } = useAuth();

  const deletePerson = async (id) => {
    if (!canDelete) {
      setFlash({ theme: "danger", text: "Nemáte oprávnění mazat osoby." });
      return;
    }
    const ok = window.confirm("Opravdu chcete osobu odstranit?");
    if (!ok) return;

    try {
      await apiDelete("/api/persons/" + id);
      setPersons((prev) =>
        prev.filter((item) => String(item._id ?? item.personId ?? item.id) !== String(id))
      );
      setFlash({ theme: "success", text: "Osoba byla odstraněna." });
    } catch (error) {
      setFlash({ theme: "danger", text: error.message || "Smazání selhalo." });
    }
  };

  const location = useLocation();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    const f = location.state?.flash;
    if (f) {
      setFlash(f);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 3000);
    return () => clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    apiGet("/api/persons")
      .then((data) => setPersons(data))
      .catch((e) => setFlash({ theme: "danger", text: e.message || "Načtení selhalo." }));
  }, []);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h1>Seznam osob</h1>
        {canWrite && (
          <Link to="/persons/create" className="btn btn-primary">
            Nová osoba
          </Link>
        )}
      </div>

      {flash && <FlashMessage theme={flash.theme} text={flash.text} />}

      <PersonTable
        deletePerson={deletePerson}
        items={persons}
        label="Počet osob:"
        canWrite={canWrite}
        canDelete={canDelete}
      />
    </div>
  );
};

export default PersonIndex;
