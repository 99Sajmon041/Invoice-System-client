import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiPost } from "../utils/api";
import FlashMessage from "../components/FlashMessage";
import InputField from "../components/InputField";
import { notifyAuthChanged } from "./useAuth";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password
      };
      const data = await apiPost("/api/auth/register", payload);
      localStorage.setItem("auth", JSON.stringify(data));
      notifyAuthChanged();
      navigate("/persons");
    } catch (ex) {
      setErr(ex.message || "Registrace selhala.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h2 className="mb-3">Registrace</h2>

      {err && <FlashMessage type="danger" text={err} className="mb-3" />}

      <form onSubmit={onSubmit} noValidate>
        <div className="mb-3">
          <InputField
            type="text"
            label="Jméno"
            name="firstName"
            value={form.firstName}
            handleChange={handleChange}
            required
            minLength={2}
            maxLength={100}
            autoComplete="given-name"
            prompt="Zadejte jméno"
          />
        </div>

        <div className="mb-3">
          <InputField
            type="text"
            label="Příjmení"
            name="lastName"
            value={form.lastName}
            handleChange={handleChange}
            required
            minLength={2}
            maxLength={100}
            autoComplete="family-name"
            prompt="Zadejte příjmení"
          />
        </div>

        <div className="mb-3">
          <InputField
            type="email"
            label="E-mail"
            name="email"
            value={form.email}
            handleChange={handleChange}
            required
            maxLength={256}
            autoComplete="username"
            prompt="např. uzivatel@example.com"
          />
        </div>

        <div className="mb-3">
          <InputField
            type="password"
            label="Heslo"
            name="password"
            value={form.password}
            handleChange={handleChange}
            required
            minLength={8}
            autoComplete="new-password"
            prompt="min. 8 znaků"
          />
        </div>

        <button className="btn btn-success w-100" type="submit" disabled={loading}>
          {loading ? "Registruji..." : "Registrovat"}
        </button>
      </form>

      <div className="text-center mt-3">
        Už máš účet? <Link to="/login">Přihlas se</Link>
      </div>
    </div>
  );
}
