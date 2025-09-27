import React, {useEffect, useState} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import FlashMessage  from "../components/FlashMessage";

import {apiDelete, apiGet} from "../utils/api";

import PersonTable from "./PersonTable";

const PersonIndex = () => {
    const [persons, setPersons] = useState([]);

    const deletePerson = async (id) => {
        const ok = window.confirm("Opravdu chcete osobu odstranit?");
        if(!ok) return;

        try {
            await apiDelete("/api/persons/" + id);
            setPersons((prev) => prev.filter((item) => item._id !== id));
        } catch (error) {
            alert(error.message)
        }
    };

    const location = useLocation();
    const navigate = useNavigate();
    const [flash, setFlash] = useState(null);

    useEffect(() => {
        const f = location.state?.flash;
        if(f) {
            setFlash(f);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state, navigate, location.pathname])

    useEffect(() => {
        if(!flash) return;
        const t = setTimeout(() => setFlash(null), 3000);
        return () => clearTimeout(t);
    }, [flash]);

    useEffect(() => {
        apiGet("/api/persons").then((data) => setPersons(data));
    }, []);

    return (
        <div>
            <h1>Seznam osob</h1>
            {flash && <FlashMessage theme={flash.theme} text={flash.text}/>}
            <PersonTable
                deletePerson={deletePerson}
                items={persons}
                label="Počet osob:"
            />
        </div>
    );
};
export default PersonIndex;
