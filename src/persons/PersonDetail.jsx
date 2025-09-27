import React, {useEffect, useState} from "react";
import {useParams, Link} from "react-router-dom";
import { apiGet } from "../utils/api";

import { countryLabel } from "./Country";

const PersonDetail = () => {
    const {id} = useParams();
    const [person, setPerson] = useState({});

    useEffect(() => {
       apiGet("/api/persons/" + id)
            .then((data) => setPerson(data))
            .catch((error) => console.log((error)));
    }, [id]);
    const country = countryLabel(person.country);

   return (
    <div className="vstack gap-3">
        <div className="d-flex align-items-center justify-content-between">
        <h1>Detail osoby</h1>
        <Link to="/persons" className="btn btn-outline-secondary btn-sm">
            Zpět na seznam
        </Link>
        </div>

        <h3 className="text-center">
        {person.name} {person.identificationNumber ? `(${person.identificationNumber})` : ""}
        </h3>

        <div className="table-responsive">
        <table className="table table-sm table-bordered">
            <tbody>
            <tr>
                <th style={{width: 200}}>DIČ:</th>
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
                    ? `${person.street ?? ""}${person.street ? ", " : ""}${person.city ?? ""}${person.zip ? " " + person.zip : ""}${(person.country || "").toString() ? ", " + countryLabel(person.country) : ""}`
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
