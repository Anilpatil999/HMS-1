import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Context } from "../main";
import axios from "axios";
import { toast } from "react-toastify";
import { FaHome, FaInfoCircle, FaSignInAlt, FaSignOutAlt } from "react-icons/fa";
import logo from "../assets/logo.jpg";

const Header = () => {
  const { isAuthenticated, setIsAuthenticated, setUser, isDoctorAuth, setIsDoctorAuth, setDoctor, isPatientAuth, setIsPatientAuth, setPatient, isPharmacistAuth, setIsPharmacistAuth, setPharmacist } = useContext(Context);
  const navigate = useNavigate();

  // Handle logout
  const logOutHandle = async () => {
    try {
      if (isDoctorAuth) {
        const res = await axios.get(
          "http://localhost:3030/api/v1/user/logout-doctor",
          { withCredentials: true }
        );
        toast.success(res.data.message);
        setIsDoctorAuth(false);
        setDoctor({});
      } else if (isPatientAuth) {
        const res = await axios.get(
          "http://localhost:3030/api/v1/user/logout-patient",
          { withCredentials: true }
        );
        toast.success(res.data.message);
        setIsPatientAuth(false);
        setPatient({});
        setIsAuthenticated(false);
        setUser({});
      } else if (isPharmacistAuth) {
        const res = await axios.get(
          "http://localhost:3030/api/v1/user/logout-pharmacist",
          { withCredentials: true }
        );
        toast.success(res.data.message);
        setIsPharmacistAuth(false);
        setPharmacist({});
      }
      navigate("/login");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Logout failed. Please try again."
      );
    }
  };

  // Handle login navigation
  const handleLogin = () => {
    navigate("/login");
  };

  return (
    <div className="shadow-lg bg-blue-200 fixed top-0 left-0 right-0 z-10">
      <div className="max-w-[1540px] mx-auto py-2 px-8 text-black">
        <nav className="flex justify-between items-center">
          <div className="flex-1 flex items-center gap-4">
            <Link to="/" className="flex items-center gap-4">
              <img src={logo} alt="Hospital Management System Logo" className="h-12 w-12 rounded-full" />
<span className="text-2xl font-bold">Clinic</span>
            </Link>
          </div>
          <div className="hidden lg:flex flex-2">
            <div className="flex gap-6 items-center">
              <Link
                to="/"
                className="text-gray-900 cursor-pointer hover:text-black font-semibold hover:underline hover:underline-offset-8 flex items-center gap-2"
              >
                <FaHome size={18} />
                Home
              </Link>
              <Link
                to="/about"
                className="text-gray-900 cursor-pointer hover:text-black font-semibold hover:underline hover:underline-offset-8 flex items-center gap-2"
              >
                <FaInfoCircle size={18} />
                About
              </Link>

              {isPatientAuth ? (
                <Link
                  to="/patient-dashboard"
                  className="text-gray-900 cursor-pointer hover:text-black font-semibold hover:underline hover:underline-offset-8 flex items-center gap-2"
                >
                  Patient Dashboard
                </Link>
              ) : isDoctorAuth ? (
                <Link
                  to="/doctor-dashboard"
                  className="text-gray-900 cursor-pointer hover:text-black font-semibold hover:underline hover:underline-offset-8 flex items-center gap-2"
                >
                  Doctor Dashboard
                </Link>
              ) : isPharmacistAuth ? (
                <Link
                  to="/pharmacist-dashboard"
                  className="text-gray-900 cursor-pointer hover:text-black font-semibold hover:underline hover:underline-offset-8 flex items-center gap-2"
                >
                  Pharmacist Dashboard
                </Link>
              ) : (
                <button
                  onClick={handleLogin}
                  className="text-gray-900 cursor-pointer hover:text-black font-semibold hover:underline hover:underline-offset-8 flex items-center gap-2"
                >
                  <FaSignInAlt size={18} />
                  Login
                </button>
              )}
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Header;
