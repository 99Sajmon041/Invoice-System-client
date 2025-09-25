import React from "react";
import {
  BrowserRouter as Router,
  Link,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";

import PersonIndex from "./persons/PersonIndex";
import PersonDetail from "./persons/PersonDetail";
import PersonForm from "./persons/PersonForm";
import InvoiceIndex from "./invoices/InvoiceIndex";

export function App() {
  return (
    <Router>
      <div className="container">
        <nav className="navbar navbar-expand-lg navbar-light bg-light mb-3">
          <div className="navbar navbar-expand-lg navbar-light bg-light mb-3">
            <div className="container-fluid">
              <Link className="navbar-brand fw-bold" to="/">Invoices</Link>
              <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain">
                <span className="navbar-toggler-icon"></span>
              </button>
              <div className="collapse navbar-collapse" id="navMain">
                <ul>
                  <li className="nav-item"><Link to="/invoices" className="nav-link">Faktury</Link></li>
                  <li className="nav-item"><Link to="/persons" className="nav-link">Osoby</Link></li>
                  <li className="nav-item"><Link to="/statistics" className="nav-link">Statistiky</Link></li>
                </ul>
                <ul className="navbar-nav ms-auto">
                  <li className="nav-item"><Link to="/login" className="nav-link">Přihlášení</Link></li>
                  <li className="nav-item"><Link to="/register" className="nav-link">Registrace</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </nav>

        <Routes>
          <Route index element={<Navigate to={"/persons"} />} />
          <Route path="/invoices" element={<InvoiceIndex />}/>
          <Route path="/persons">
            <Route index element={<PersonIndex />} />
            <Route path="show/:id" element={<PersonDetail />} />
            <Route path="create" element={<PersonForm />} />
            <Route path="edit/:id" element={<PersonForm />} />
          </Route>
          <Route path="/statistics" element={<div>Statistiky</div>}/>
          <Route path="/login" element={<div>Přihlášení</div>}/>
          <Route path="/register" element={<div>Registrace</div>}/>
        </Routes>
      </div>
    </Router>
  );
}

export default App;
