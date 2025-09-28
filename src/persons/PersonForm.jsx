import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

import { apiGet, apiPost, apiPut } from "../utils/api";

import InputField from "../components/InputField";
import InputCheck from "../components/InputCheck";

import Country from "./Country";
import { useAuth } from "../auth/useAuth";

const PersonForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { canWrite } = useAuth();

  const [person, setPerson] = useState({
    name: "",
    identificationNumber: "",
    taxNumber: "",
    accountNumber: "",
    bankCode: "",
    iban: "",
    telephone: "",
    mail: "",
    street: "",
    zip: "",
    city: "",
    country: Country.CZECHIA,
    note: ""
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let alive = true;

    setLoading(true);
    setError("");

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

  const disabled = !canWrite;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (disabled) {
      setFieldErrors({ _other: ["Pro uložení je nutné přihlášení s rolí Client nebo Admin."] });
      return;
    }

    (id ? apiPut("/api/persons/" + id, person) : apiPost("/api/persons", person))
      .then(() => {
        setFieldErrors({});
        navigate("/persons", {
          state: { flash: { theme: "success", text: "Uložení osoby proběhlo úspěšně." } },
        });
      })
      .catch((err) => {
        setFieldErrors(err.validation ?? { _other: [err.message] });
      });
  };

  if (loading) return <div>Načítám…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between">
        <h1>{id ? "Upravit" : "Vytvořit"} osobu</h1>
        <Link to="/persons" className="btn btn-outline-secondary btn-sm">
          Zpět na seznam
        </Link>
      </div>
      <hr />

      {disabled && (
        <div className="alert alert-warning">
          Nemáš oprávnění vytvářet ani upravovat osoby. Přihlas se jako <strong>Client</strong> nebo <strong>Admin</strong>.
        </div>
      )}

      {Object.keys(fieldErrors).length > 0 && (
        <div className="alert alert-danger" style={{ whiteSpace: "pre-line" }}>
          {Object.values(fieldErrors).flat().join("\n")}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <fieldset disabled={disabled}>
          <InputField
            required
            type="text"
            name="personName"
            min="3"
            label="Jméno"
            prompt="Zadejte celé jméno"
            value={person.name}
            handleChange={(e) => setPerson({ ...person, name: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="identificationNumber"
            min="3"
            label="IČO"
            prompt="Zadejte IČO"
            value={person.identificationNumber}
            handleChange={(e) => setPerson({ ...person, identificationNumber: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="taxNumber"
            min="3"
            label="DIČ"
            prompt="Zadejte DIČ"
            value={person.taxNumber}
            handleChange={(e) => setPerson({ ...person, taxNumber: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="accountNumber"
            min="3"
            label="Číslo bankovního účtu"
            prompt="Zadejte číslo bankovního účtu"
            value={person.accountNumber}
            handleChange={(e) => setPerson({ ...person, accountNumber: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="bankCode"
            min="3"
            label="Kód banky"
            prompt="Zadejte kód banky"
            value={person.bankCode}
            handleChange={(e) => setPerson({ ...person, bankCode: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="IBAN"
            min="3"
            label="IBAN"
            prompt="Zadejte IBAN"
            value={person.iban}
            handleChange={(e) => setPerson({ ...person, iban: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="telephone"
            min="3"
            label="Telefon"
            prompt="Zadejte telefon"
            value={person.telephone}
            handleChange={(e) => setPerson({ ...person, telephone: e.target.value })}
          />

          <InputField
            required
            type="email"
            name="mail"
            min="3"
            label="Mail"
            prompt="Zadejte e-mail"
            value={person.mail}
            handleChange={(e) => setPerson({ ...person, mail: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="street"
            min="3"
            label="Ulice"
            prompt="Zadejte ulici"
            value={person.street}
            handleChange={(e) => setPerson({ ...person, street: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="ZIP"
            min="3"
            label="PSČ"
            prompt="Zadejte PSČ"
            value={person.zip}
            handleChange={(e) => setPerson({ ...person, zip: e.target.value })}
          />

          <InputField
            required
            type="text"
            name="city"
            min="3"
            label="Město"
            prompt="Zadejte město"
            value={person.city}
            handleChange={(e) => setPerson({ ...person, city: e.target.value })}
          />

          <InputField
            type="text"
            name="note"
            label="Poznámka"
            value={person.note}
            handleChange={(e) => setPerson({ ...person, note: e.target.value })}
          />

          <h6>Země:</h6>

          <InputCheck
            type="radio"
            name="country"
            label="Česká republika"
            value={Country.CZECHIA}
            handleChange={(e) => setPerson({ ...person, country: Number(e.target.value) })}
            checked={Country.CZECHIA === person.country}
          />

          <InputCheck
            type="radio"
            name="country"
            label="Slovensko"
            value={Country.SLOVAKIA}
            handleChange={(e) => setPerson({ ...person, country: Number(e.target.value) })}
            checked={Country.SLOVAKIA === person.country}
          />

          <input type="submit" className="btn btn-primary" value="Uložit" />
        </fieldset>
      </form>
    </div>
  );
};

export default PersonForm;
