import React, { useContext, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./page/Home";
import PageNotFound from "./page/PageNotFound";
import PrivacyandPolicy from "./page/PrivacyandPolicy";
import Contact from "./page/Contact";

import Appointment from "./page/Appointment";
import Register from "./page/Register";
import Login from "./page/Login";

import Header from "./components/Header";
import Footer from "./components/Footer";
import About from "./page/About";
import DoctorDashboard from "./page/DoctorDashboard";
import PatientDashboard from "./page/PatientDashboard";
import PharmacistDashboard from "./page/PharmacistDashboard";
import PharmacistMedicines from "./components/PharmacistMedicines";
import PrescriptionManagement from "./components/PrescriptionManagement";
import MedicineBilling from "./components/MedicineBilling";
import ProtectedRoute from "./components/ProtectedRoute";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Context } from "./main";
import axios from "axios";
const App = () => {
  // const { isAuth, setIsAuth, setUser } = useContext(Context);

  // // get single patinent
  // useEffect(() => {
  //   const fatchUser = async () => {
  //     try {
  //       const response = await axios.get(
  //         "http://localhost:3030/api/v1/user/single-patient",
  //         { withCredentials: true }
  //       );
  //       setIsAuth(true);
  //       setUser(response.data.user);
  //     } catch (error) {
  //       setIsAuth(false);
  //       setUser({});
  //     }
  //   };
  //   fatchUser();
  // }, [isAuth]);

  const { setIsAuthenticated, setUser, setIsDoctorAuth, setDoctor, setIsPatientAuth, setPatient, setIsPharmacistAuth, setPharmacist } = useContext(Context);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3030/api/v1/user/single-patient",
          { withCredentials: true }
        );
        setIsAuthenticated(true);
        setUser(response.data.user);
        setIsPatientAuth(true);
        setPatient(response.data.user);
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Error fetching patient:", error);
        }
        setIsAuthenticated(false);
        setUser({});
        setIsPatientAuth(false);
        setPatient({});
      }
    };

    const fetchDoctor = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3030/api/v1/user/single-doctor",
          { withCredentials: true }
        );
        setIsDoctorAuth(true);
        setDoctor(response.data.user);
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Error fetching doctor:", error);
        }
        setIsDoctorAuth(false);
        setDoctor({});
      }
    };

    const fetchPharmacist = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3030/api/v1/user/single-pharmacist",
          { withCredentials: true }
        );
        setIsPharmacistAuth(true);
        setPharmacist(response.data.user);
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Error fetching pharmacist:", error);
        }
        setIsPharmacistAuth(false);
        setPharmacist({});
      }
    };

    fetchUser();
    fetchDoctor();
    fetchPharmacist();
  }, []);

  return (
    <div>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacyAndPolicy" element={<PrivacyandPolicy />} />
        <Route path="/doctor-dashboard" element={<ProtectedRoute role="Doctor"><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/patient-dashboard" element={<ProtectedRoute role="Patient"><PatientDashboard /></ProtectedRoute>} />
        <Route path="/pharmacist-dashboard" element={<ProtectedRoute role="Pharmacist"><PharmacistDashboard /></ProtectedRoute>} />
        <Route path="/pharmacist/medicines" element={<ProtectedRoute role="Pharmacist"><PharmacistMedicines /></ProtectedRoute>} />
        <Route path="/pharmacist/prescriptions" element={<ProtectedRoute role="Pharmacist"><PrescriptionManagement /></ProtectedRoute>} />
        <Route path="/pharmacist/billing" element={<ProtectedRoute role="Pharmacist"><MedicineBilling /></ProtectedRoute>} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
      <Footer />
      <ToastContainer position="top-center" />
    </div>
  );
};

export default App;
