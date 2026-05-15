import React, { useContext, useEffect, useRef, useState } from "react";
import { Context } from "../main";
import { useNavigate, useLocation } from "react-router-dom";
import { TiHome } from "react-icons/ti";
import { FaUserDoctor } from "react-icons/fa6";
import { MdAddModerator } from "react-icons/md";
import { IoPersonAddSharp } from "react-icons/io5";
import { AiFillMessage } from "react-icons/ai";
import { FaUserFriends, FaPills, FaUserNurse } from "react-icons/fa";
import { RiLogoutBoxFill } from "react-icons/ri";
import { GiHamburgerMenu } from "react-icons/gi";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import axios from "axios";
import { toast } from "react-toastify";

const Sidebar = ({ collapsed, setCollapsed }) => {
  const [show, setShow] = useState(false); // mobile show/hide
  const [tooltip, setTooltip] = useState(null);
  const { isAuthenticated, setIsAuthenticated, setAdminToken } =
    useContext(Context);

  const navigate = useNavigate();
  const location = useLocation();

  const overlayRef = useRef(null);

  // Close sidebar on escape (mobile)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setShow(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navAndClose = (path) => {
    navigate(path);
    setShow(false);
  };

  // Logout
  const handleLogOut = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:3030/api/v1/user/logout-admin",
        { withCredentials: true }
      );
      toast.success(data.message || "Logged out");
      setIsAuthenticated(false);
      setAdminToken("");
      localStorage.removeItem("adminToken");
      navigate("/login"); // optional redirect after logout
    } catch (error) {
      toast.error(error?.response?.data?.message || "Logout failed");
    } finally {
      setShow(false);
    }
  };

  // Helper to render a menu item to avoid repeating JSX
  const MenuItem = ({
    onClick,
    label,
    Icon,
    active = false,
    tooltipText = "",
    ariaLabel,
  }) => (
    <div
      role="button"
      tabIndex={0}
      aria-label={ariaLabel || label}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick();
      }}
      onMouseEnter={() => collapsed && setTooltip(tooltipText || label)}
      onMouseLeave={() => setTooltip(null)}
      className={`flex items-center cursor-pointer p-3 rounded-lg transition-all duration-300
        ${collapsed ? "justify-center relative" : "space-x-4"}
        ${active ? "shadow-lg" : ""}
        hover:scale-[1.01] hover:shadow-md`}
    >
      <Icon className="text-2xl" />
      {!collapsed && <span className="text-sm font-semibold">{label}</span>}
    </div>
  );

  if (!isAuthenticated) return null;

  return (
    <>
      {/* Mobile overlay */}
      {show && (
        <div
          ref={overlayRef}
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-40"
          onClick={() => setShow(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <nav
        role="navigation"
        aria-label="Main navigation"
        className={`fixed top-0 left-0 h-full
          bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800
          shadow-2xl text-white border-r border-slate-700
          transform transition-all duration-700 ease-in-out z-50
          flex flex-col justify-start gap-4 overflow-y-auto
          ${show ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0"}
          lg:translate-x-0 lg:opacity-100
          ${collapsed ? "lg:w-[70px]" : "lg:w-[200px]"}
          ${collapsed ? "p-3" : "p-6"}`}
      >
        {/* Desktop collapse toggle */}
        <div className="hidden lg:flex items-center justify-start mb-4">
          <button
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-300 hover:bg-slate-700 hover:text-white p-2 rounded-lg transition-colors duration-300"
          >
            {collapsed ? (
              <FaChevronRight className="text-lg transition-transform duration-300" />
            ) : (
              <FaChevronLeft className="text-lg transition-transform duration-300" />
            )}
          </button>
        </div>

        {/* Menu items */}
        <div className="flex flex-col gap-2 mt-2">
          <MenuItem
            onClick={() => navAndClose("/")}
            label="Home"
            Icon={(props) => <TiHome {...props} className="text-indigo-300" />}
            active={location.pathname === "/"}
            tooltipText="Home"
            ariaLabel="Go to home"
          />

          <MenuItem
            onClick={() => navAndClose("/all-doctors")}
            label="Doctors"
            Icon={(props) => <FaUserDoctor {...props} className="text-emerald-300" />}
            active={location.pathname === "/all-doctors"}
            tooltipText="Doctors"
            ariaLabel="View all doctors"
          />

          <MenuItem
            onClick={() => navAndClose("/add-new/admin")}
            label="Add Admin"
            Icon={(props) => <MdAddModerator {...props} className="text-amber-300" />}
            active={location.pathname === "/add-new/admin"}
            tooltipText="Add Admin"
          />

          <MenuItem
            onClick={() => navAndClose("/add-new/doctor")}
            label="Add Doctor"
            Icon={(props) => <IoPersonAddSharp {...props} className="text-violet-300" />}
            active={location.pathname === "/add-new/doctor"}
            tooltipText="Add Doctor"
          />

          <MenuItem
            onClick={() => navAndClose("/add-new/pharmacist")}
            label="Add Pharmacist"
            Icon={(props) => <FaUserNurse {...props} className="text-orange-300" />}
            active={location.pathname === "/add-new/pharmacist"}
            tooltipText="Add Pharmacist"
          />

          <MenuItem
            onClick={() => navAndClose("/all-messages")}
            label="Messages"
            Icon={(props) => <AiFillMessage {...props} className="text-rose-300" />}
            active={location.pathname === "/all-messages"}
            tooltipText="Messages"
          />

          <MenuItem
            onClick={() => navAndClose("/all-patients")}
            label="Patients"
            Icon={(props) => <FaUserFriends {...props} className="text-sky-300" />}
            active={location.pathname === "/all-patients"}
            tooltipText="Patients"
          />

          <MenuItem
            onClick={() => navAndClose("/medicines")}
            label="Medicines"
            Icon={(props) => <FaPills {...props} className="text-lime-300" />}
            active={location.pathname === "/medicines"}
            tooltipText="Medicines"
          />

          <div className="mt-2" />

          <div
            role="button"
            tabIndex={0}
            aria-label="Logout"
            onClick={handleLogOut}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleLogOut();
            }}
            onMouseEnter={() => collapsed && setTooltip("Logout")}
            onMouseLeave={() => setTooltip(null)}
            className={`flex items-center cursor-pointer p-3 rounded-lg transition-all duration-300
              ${collapsed ? "justify-center relative" : "space-x-4"}`}
          >
            <RiLogoutBoxFill className="text-2xl text-red-300" />
            {!collapsed && <span className="text-sm font-semibold">Logout</span>}
          </div>
        </div>

        {/* Tooltip */}
        {collapsed && tooltip && (
          <div
            className="fixed top-1/2 left-[72px] transform -translate-y-1/2 bg-slate-700 text-white px-3 py-2 rounded-lg shadow-xl text-sm font-medium z-60 hidden lg:block"
            role="status"
            aria-live="polite"
          >
            {tooltip}
            <div className="absolute top-1/2 right-full transform -translate-y-1/2 border-4 border-transparent border-r-slate-700" />
          </div>
        )}

        {/* Mobile hamburger (over the content, not inside the sidebar) */}
        <div
          className="fixed top-4 left-4 p-3 z-50 bg-slate-800 rounded-lg shadow-xl lg:hidden border border-slate-600"
          aria-hidden={false}
        >
          <GiHamburgerMenu
            className="cursor-pointer text-slate-300 hover:text-white text-2xl transition-colors duration-300"
            onClick={() => setShow((s) => !s)}
            aria-label="Open menu"
          />
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
