import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { Context } from "../main";
import { MdInventory, MdReceipt, MdAssignment, MdLogout } from "react-icons/md";

const PharmacistSidebar = () => {
  const { pharmacist } = useContext(Context);
  const location = useLocation();

  const menuItems = [
    {
      path: "/pharmacist/dashboard",
      name: "Dashboard",
      icon: <MdAssignment size={20} />,
    },
    {
      path: "/pharmacist/medicines",
      name: "Medicine Inventory",
      icon: <MdInventory size={20} />,
    },
    {
      path: "/pharmacist/prescriptions",
      name: "Prescription Management",
      icon: <MdReceipt size={20} />,
    },
    {
      path: "/pharmacist/billing",
      name: "Medicine Billing",
      icon: <MdReceipt size={20} />,
    },
  ];

  const handleLogout = () => {
    // Handle logout logic here
    window.location.href = "/login";
  };

  return (
    <div className="bg-white shadow-lg h-full w-64 fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">Pharmacist Panel</h2>
        <p className="text-sm text-gray-600 mt-1">
          Welcome, {pharmacist?.firstName} {pharmacist?.lastName}
        </p>
      </div>

      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.path
                    ? "bg-blue-500 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item.icon}
                <span className="font-medium">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <MdLogout size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default PharmacistSidebar;
