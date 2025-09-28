import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiPost } from "../utils/api";
import FlashMessage from "../components/FlashMessage";
import InputField from "../components/InputField";
import { notifyAuthChanged } from "./useAuth";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    if (name === "email") setEmail(value);
    if (name === "password") setPassword(value);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const data = await apiPost("/api/auth/login", { email, password });
      localStorage.setItem("auth", JSON.stringify(data));
      notifyAuthChanged();notifyAuthChanged
      navigate("/persons");
    } catch (ex) {
      setErr(ex.message || "Přihlášení selhalo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <h2 className="mb-3">Přihlášení</h2>

      {err && <FlashMessage type="danger" text={err} className="mb-3" />}

      <form onSubmit={onSubmit} noValidate>
        <div className="mb-3">
          <InputField
            type="email"
            label="E-mail"
            name="email"
            value={email}
            handleChange={handleChange}
            required
            autoComplete="username"
            maxLength={256}
            prompt="např. uzivatel@example.com"
          />
        </div>

        <div className="mb-3">
          <InputField
            type="password"
            label="Heslo"
            name="password"
            value={password}
            handleChange={handleChange}
            required
            autoComplete="current-password"
            prompt="min. 8 znaků"
          />
        </div>

        <button className="btn btn-primary w-100" type="submit" disabled={loading}>
          {loading ? "Přihlašuji..." : "Přihlásit"}
        </button>
      </form>

      <div className="text-center mt-3">
        Nemáš účet? <Link to="/register">Zaregistruj se</Link>
      </div>
    </div>
  );
}
