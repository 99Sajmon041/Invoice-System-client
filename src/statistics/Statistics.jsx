import React, { useEffect, useState, useCallback } from "react";
import { apiGet } from "../utils/api";
import InvoiceStatsCard from "./InvoiceStatsCard";
import PersonStatsTable from "./PersonStatsTable";

export default function Statistics() {
  const [invoiceStats, setInvoiceStats] = useState(null);
  const [invoiceError, setInvoiceError] = useState("");
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  const [personRows, setPersonRows] = useState([]);
  const [personError, setPersonError] = useState("");
  const [personLoading, setPersonLoading] = useState(false);

  const loadInvoices = useCallback(() => {
    setInvoiceLoading(true);
    setInvoiceError("");
    apiGet("/api/invoices/statistics")
        .then((data) => setInvoiceStats(data))
        .catch((err) => setInvoiceError(err.message || "Chyba při načítání statistik faktur"))
        .finally(() => setInvoiceLoading(false));
  }, []);

  const loadPersons = useCallback(() => {
    setPersonLoading(true);
    setPersonError("");
    apiGet("/api/persons/statistics")
        .then((data) => {
            setPersonRows(data);
            console.log("person stats len: ", data.length);
        })
        .catch((err) => setPersonError(err.message || "Chyba načítání statistik osob"))
        .finally(() => setPersonLoading(false));
  }, []);

  useEffect(() => {
    loadInvoices();
    loadPersons();
  }, [loadInvoices, loadPersons]);

  return(
    <div>
        <h1>Statistiky</h1>
        <hr />

        <InvoiceStatsCard
            stats={invoiceStats}
            loading={invoiceLoading}
            error={invoiceError}
            onRetry={loadInvoices}
        />

        <PersonStatsTable
            rows={personRows}
            loading={personLoading}
            error={personError}
            onRetry={loadPersons}
        />
    </div>
  );
}