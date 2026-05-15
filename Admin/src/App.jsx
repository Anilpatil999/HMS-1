import React, { useContext, useEffect, useState } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import AddNewDoctor from "./components/AddNewDoctor";
import AddNewAdmin from "./components/AddNewAdmin";
import AddNewPharmacist from "./components/AddNewPharmacist";
import Messages from "./components/Messages";
import Patients from "./components/Patients";
import Doctors from "./components/Doctors";
import Medicines from "./components/Medicines";
import Transactions from "./components/Transactions";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Context } from "./main";
import axios from "axios";

const App = () => {
  const { isAuthenticated, setIsAuthenticated, setAdmin, adminToken } = useContext(Context);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3030/api/v1/user/single-admin",
          {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
          }
        );
        setIsAuthenticated(true);
        setAdmin(response?.data?.user);
      } catch (error) {
        setIsAuthenticated(false);
        setAdmin({});
      }
    };
    if (adminToken) {
      fetchUser();
    }
  }, [setIsAuthenticated, setAdmin, adminToken]);

  return (
    <div className="flex">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className={`flex-1 transition-all duration-700 ease-in-out ${collapsed ? 'lg:ml-[70px]' : 'lg:ml-[200px]'} ml-0`}>
        <Routes>
          <Route
            path="/"
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/login"
            element={!isAuthenticated ? <Login /> : <Navigate to="/" />}
          />
          <Route path="/add-new/doctor" element={<AddNewDoctor />} />
          <Route path="/add-new/admin" element={<AddNewAdmin />} />
          <Route path="/add-new/pharmacist" element={<AddNewPharmacist />} />
          <Route path="/all-messages" element={<Messages />} />
          <Route path="/all-patients" element={<Patients />} />
          <Route path="/all-doctors" element={<Doctors />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/transactions" element={<Transactions />} />
        </Routes>
        <ToastContainer position="top-center" />
      </div>
    </div>
  );
};

export default App;
