import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { createContext, useState } from "react";

export const Context = createContext({ isAuthenticated: false, isDoctorAuth: false, isPatientAuth: false, isPharmacistAuth: false });

const Apps = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState({});
  const [isDoctorAuth, setIsDoctorAuth] = useState(false);
  const [doctor, setDoctor] = useState({});
  const [isPatientAuth, setIsPatientAuth] = useState(false);
  const [patient, setPatient] = useState({});
  const [isPharmacistAuth, setIsPharmacistAuth] = useState(false);
  const [pharmacist, setPharmacist] = useState({});

  return (
    <Context.Provider value={{ isAuthenticated, setIsAuthenticated, user, setUser, isDoctorAuth, setIsDoctorAuth, doctor, setDoctor, isPatientAuth, setIsPatientAuth, patient, setPatient, isPharmacistAuth, setIsPharmacistAuth, pharmacist, setPharmacist }}>
      <App />
    </Context.Provider>
  );
};

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Apps />
  </BrowserRouter>
);
