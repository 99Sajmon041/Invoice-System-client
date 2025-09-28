import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { apiGet, apiPost, apiPut } from "../utils/api";
import { useAuth } from "../auth/useAuth";

import InputField from "../components/InputField";
import InputSelect from "../components/InputSelect";

const toYMD = (d) => {
  if (!d) return "";
  const dt = typeof d === "string" ? new Date(d) : d;
  const local = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const toDecimal = (val) => {
  if (val === null || val === undefined || val === "") return null;
  const s = String(val).replace(/\s/g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

const initialInvoice = {
  invoiceNumber: "",
  issued: "",
  dueDate: "",
  product: "",
  price: "",
  note: "",
  sellerId: "",
  buyerId: "",
};

export default function InvoiceForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { canWrite } = useAuth();

  const [invoice, setInvoice] = useState(initialInvoice);
  const [people, setPeople] = useState([]);
  const [sentState, setSent] = useState(false);
  const [successState, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const disabled = !canWrite;

  useEffect(() => {
    apiGet("/api/persons?limit=1000")
      .then(setPeople)
      .catch(() => setPeople([]));
  }, []);

  useEffect(() => {
    if (!id) return;
    apiGet("/api/invoices/" + id).then((data) => {
      const sId =
        data.sellerId ??
        data.seller?.personId ??
        data.seller?._id ??
        "";
      const bId =
        data.buyerId ??
        data.buyer?.personId ??
        data.buyer?._id ??
        "";

      setInvoice({
        invoiceNumber: data.invoiceNumber ?? "",
        issued: toYMD(data.issued),
        dueDate: toYMD(data.dueDate),
        product: data.product ?? "",
        price: data.price ?? "",
        note: data.note ?? "",
        sellerId: sId?.toString() ?? "",
        buyerId: bId?.toString() ?? "",
      });
    });
  }, [id]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!canWrite) {
      setFieldErrors({ _other: ["Pro uložení je nutné přihlášení s rolí Client nebo Admin."] });
      return;
    }

    const payload = {
      invoiceNumber: Number(invoice.invoiceNumber),
      issued: invoice.issued ? new Date(invoice.issued) : null,
      dueDate: invoice.dueDate ? new Date(invoice.dueDate) : null,
      product: (invoice.product || "").slice(0, 30),
      price: toDecimal(invoice.price),
      note: (invoice.note || "").slice(0, 200),
      seller: invoice.sellerId ? { _id: Number(invoice.sellerId) } : null,
      buyer:  invoice.buyerId  ? { _id: Number(invoice.buyerId) }  : null,
/*
      sellerId: invoice.sellerId ? Number(invoice.sellerId) : null,
      buyerId: invoice.buyerId ? Number(invoice.buyerId) : null,
*/
    };

    (id ? apiPut("/api/invoices/" + id, payload) : apiPost("/api/invoices", payload))
      .then(() => {
        setSent(true);
        setSuccess(true);
        setFieldErrors({});
        navigate("/invoices", {
          state: { flash: { theme: "success", text: "Faktura byla úspěšně uložena." } },
        });
      })
      .catch((err) => {
        console.error("Invoice save failed:", err);
        setSent(true);
        setSuccess(false);
        setFieldErrors(err.validation ?? { _other: [err.message] });
      });
  };

  const sent = sentState;
  const success = successState;

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between">
        <h1>{id ? "Upravit" : "Vytvořit"} fakturu</h1>
        <Link to="/invoices" className="btn btn-outline-secondary btn-sm">
          Zpět na seznam
        </Link>
      </div>
      <hr />

      {disabled && (
        <div className="alert alert-warning">
          Nemáš oprávnění upravovat ani vytvářet faktury. Přihlas se jako <strong>Client</strong> nebo <strong>Admin</strong>.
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
            type="number"
            name="invoiceNumber"
            min="1"
            step="1"
            label="Číslo faktury"
            prompt="Zadejte číslo faktury"
            value={invoice.invoiceNumber}
            handleChange={(e) =>
              setInvoice((s) => ({ ...s, invoiceNumber: e.target.value }))
            }
          />

          <InputField
            required
            type="date"
            name="issued"
            label="Vystaveno"
            prompt="Zadejte datum vystavení"
            value={invoice.issued}
            handleChange={(e) => setInvoice((s) => ({ ...s, issued: e.target.value }))}
          />

          <InputField
            required
            type="date"
            name="dueDate"
            label="Splatnost"
            prompt="Zadejte datum splatnosti"
            value={invoice.dueDate}
            handleChange={(e) => setInvoice((s) => ({ ...s, dueDate: e.target.value }))}
          />

          <InputField
            required
            type="text"
            name="product"
            minLength={2}
            maxLength={30}
            label="Produkt"
            prompt="Zadejte název produktu/služby (max 30 znaků)"
            value={invoice.product}
            handleChange={(e) =>
              setInvoice((s) => ({ ...s, product: e.target.value.slice(0, 30) }))
            }
          />

          <InputField
            required
            type="number"
            name="price"
            min="1"
            step="1"
            label="Cena"
            prompt="Zadejte cenu (bez haléřů)"
            value={invoice.price}
            handleChange={(e) => setInvoice((s) => ({ ...s, price: e.target.value }))}
          />

          <InputField
            required
            type="textarea"
            name="note"
            rows={3}
            maxLength={200}
            label="Poznámka"
            prompt="Zadejte poznámku (max 200 znaků)"
            value={invoice.note}
            handleChange={(e) =>
              setInvoice((s) => ({ ...s, note: e.target.value.slice(0, 200) }))
            }
          />

          <InputSelect
            required
            name="sellerId"
            label="Prodávající"
            prompt="Vyberte prodávajícího"
            items={people}
            value={invoice.sellerId}
            handleChange={(e) =>
              setInvoice((s) => ({ ...s, sellerId: e.target.value }))
            }
          />

          <InputSelect
            required
            name="buyerId"
            label="Kupující"
            prompt="Vyberte kupujícího"
            items={people}
            value={invoice.buyerId}
            handleChange={(e) =>
              setInvoice((s) => ({ ...s, buyerId: e.target.value }))
            }
          />

          <input type="submit" className="btn btn-primary" value="Uložit" />
        </fieldset>
      </form>
    </div>
  );
}
