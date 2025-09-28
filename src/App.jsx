import React, { useState } from "react";
import {
  BrowserRouter as Router,
  NavLink,
  Link,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";

import PersonIndex from "./persons/PersonIndex";
import PersonDetail from "./persons/PersonDetail";
import PersonForm from "./persons/PersonForm";
import InvoiceIndex from "./invoices/InvoiceIndex";
import InvoiceDetail from "./invoices/InvoiceDetail";
import InvoiceForm from "./invoices/InvoiceForm";
import Statistics from "./statistics/Statistics";
import { useAuth } from "./auth/useAuth";
import "./App.css";
import Login from "./auth/Login";
import Register from "./auth/Register";
import { notifyAuthChanged } from "./auth/useAuth";

function NavBar({ onLogoutClick }) {
  const { user } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-light navbar-soft-green mb-3 shadow-sm">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to="/">Invoices</Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMain"
          aria-controls="navMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navMain">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink to="/invoices" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
                Faktury
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/persons" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
                Osoby
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/statistics" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
                Statistiky
              </NavLink>
            </li>
          </ul>

          <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
            {!user ? (
              <>
                <li className="nav-item">
                  <NavLink to="/login" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
                    Přihlášení
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/register" className={({isActive}) => "nav-link" + (isActive ? " active" : "")}>
                    Registrace
                  </NavLink>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item d-flex align-items-center px-2">
                  <span className="text-muted small">{user.email}</span>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-dark btn-sm ms-2" onClick={onLogoutClick}>
                    Odhlásit
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export function App() {
  const [rev, setRev] = useState(0);

  function handleLogout() {
    localStorage.removeItem("auth");
    notifyAuthChanged();
    setRev(x => x + 1);
  }

  return (
    <Router>
      <div className="container" data-rev={rev}>
        <NavBar onLogoutClick={handleLogout} />

        <Routes>
          <Route index element={<Navigate to="/persons" replace />} />

          <Route path="/invoices">
            <Route index element={<InvoiceIndex />} />
            <Route path="create" element={<InvoiceForm />} />
            <Route path="edit/:id" element={<InvoiceForm />} />
            <Route path=":id" element={<InvoiceDetail />} />
          </Route>

          <Route path="/persons">
            <Route index element={<PersonIndex />} />
            <Route path="create" element={<PersonForm />} />
            <Route path="edit/:id" element={<PersonForm />} />
            <Route path="show/:id" element={<PersonDetail />} />
          </Route>

          <Route path="/statistics" element={<Statistics />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="*" element={<Navigate to="/persons" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
