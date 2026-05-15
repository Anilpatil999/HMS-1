import React, { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";
import PharmacistMedicines from "../components/PharmacistMedicines";
import PrescriptionManagement from "../components/PrescriptionManagement";
import MedicineBilling from "../components/MedicineBilling";
import { MdInventory, MdReceipt, MdAssignment, MdTrendingUp } from "react-icons/md";
import pharmacistBg from "../assets/pharamacist.jpg";

const PharmacistDashboard = () => {
  const { isPharmacistAuth, pharmacist, setIsPharmacistAuth, setPharmacist } = useContext(Context);
  const [stats, setStats] = useState({
    totalMedicines: 0,
    lowStockMedicines: 0,
    totalPrescriptions: 0,
    pendingPrescriptions: 0,
    totalBills: 0,
    monthlyRevenue: 0,
  });
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:3030/api/v1/user/logout-pharmacist",
        { withCredentials: true }
      );
      toast.success(data.message);
      setIsPharmacistAuth(false);
      setPharmacist({});
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [medicinesRes, prescriptionsRes, billsRes] = await Promise.all([
          axios.get("http://localhost:3030/api/v1/medicines/pharmacist/all", { withCredentials: true }),
          axios.get("http://localhost:3030/api/v1/prescriptions/pharmacist/all", { withCredentials: true }),
          axios.get("http://localhost:3030/api/v1/bills/pharmacist/all", { withCredentials: true }),
        ]);

        const medicines = medicinesRes.data.medicines;
        const prescriptions = prescriptionsRes.data.prescriptions;
        const bills = billsRes.data.bills;

        // Calculate stats
        const lowStockMedicines = medicines.filter(med => med.stock < 10).length;
        const pendingPrescriptions = prescriptions.filter(pres => pres.status === 'Prescribed').length;

        // Calculate monthly revenue (simplified - sum of all paid bills)
        const monthlyRevenue = bills
          .filter(bill => bill.status === 'Paid')
          .reduce((sum, bill) => sum + bill.totalAmount, 0);

        // Get recent prescriptions (last 5)
        const recentPrescriptions = prescriptions
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

        setStats({
          totalMedicines: medicines.length,
          lowStockMedicines,
          totalPrescriptions: prescriptions.length,
          pendingPrescriptions,
          totalBills: bills.length,
          monthlyRevenue,
        });
        setRecentPrescriptions(recentPrescriptions);
      } catch (error) {
        toast.error("Failed to fetch dashboard statistics");
      } finally {
        setLoading(false);
      }
    };

    if (isPharmacistAuth) {
      fetchStats();
    }
  }, [isPharmacistAuth]);

  if (!isPharmacistAuth) {
    return <Navigate to="/login" />;
  }

  if (loading) {
  return (
    <div className="min-h-screen bg-gray-50 py-20 animate-fade-in">
        <div className="max-w-[1500px] mx-auto px-4">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Medicines",
      value: stats.totalMedicines,
      icon: <MdInventory size={24} />,
      color: "bg-blue-500",
    },
    {
      title: "Low Stock Alert",
      value: stats.lowStockMedicines,
      icon: <MdTrendingUp size={24} />,
      color: "bg-red-500",
    },
    {
      title: "Total Prescriptions",
      value: stats.totalPrescriptions,
      icon: <MdAssignment size={24} />,
      color: "bg-green-500",
    },
    {
      title: "Pending Prescriptions",
      value: stats.pendingPrescriptions,
      icon: <MdReceipt size={24} />,
      color: "bg-yellow-500",
    },
    {
      title: "Total Bills",
      value: stats.totalBills,
      icon: <MdReceipt size={24} />,
      color: "bg-purple-500",
    },
    {
      title: "Monthly Revenue",
      value: `₹${stats.monthlyRevenue.toLocaleString()}`,
      icon: <MdTrendingUp size={24} />,
      color: "bg-indigo-500",
    },
  ];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "medicines", label: "Medicines" },
    { id: "prescriptions", label: "Prescriptions" },
    { id: "billing", label: "Billing" },
  ];

  return (
    <div className="min-h-screen py-10 animate-fade-in" style={{ backgroundImage: `url(${pharmacistBg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}>
      <div className="max-w-[1500px] mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 hover:shadow-xl transition-all duration-300 animate-slide-up">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-blue-600">Pharmacist Dashboard</h1>
              <p className="text-gray-600">Welcome back, {pharmacist.firstName}!</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-8 hover:shadow-xl transition-all duration-300 animate-slide-up">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 ${
                  activeTab === tab.id
                    ? "bg-blue-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === "overview" && (
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {statCards.map((stat, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-full text-white ${stat.color}`}>
                        {stat.icon}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Prescriptions */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Prescriptions</h2>
                {recentPrescriptions.length === 0 ? (
                  <p className="text-gray-500">No recent prescriptions</p>
                ) : (
                  <div className="space-y-4">
                    {recentPrescriptions.map((prescription) => (
                      <div key={prescription._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium text-gray-800">
                              Patient: {prescription.patientId?.firstName} {prescription.patientId?.lastName}
                            </p>
                            <p className="text-sm text-gray-600">
                              Doctor: {prescription.doctorId?.firstName} {prescription.doctorId?.lastName}
                            </p>
                            <p className="text-sm text-gray-600">
                              Date: {new Date(prescription.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              prescription.status === 'Prescribed'
                                ? 'bg-yellow-100 text-yellow-800'
                                : prescription.status === 'Paid'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {prescription.status}
                            </span>
                            <p className="text-sm font-semibold text-gray-800 mt-1">
                              ₹{prescription.totalCost}
                            </p>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p className="font-medium">Medicines:</p>
                          <ul className="list-disc list-inside mt-1">
                            {prescription.medicines.slice(0, 3).map((med, index) => (
                              <li key={index}>
                                {med.name} - {med.quantity} {med.dosage}
                              </li>
                            ))}
                            {prescription.medicines.length > 3 && (
                              <li>...and {prescription.medicines.length - 3} more</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {activeTab === "medicines" && <PharmacistMedicines />}
          {activeTab === "prescriptions" && <PrescriptionManagement />}
          {activeTab === "billing" && <MedicineBilling />}
        </div>
      </div>
    </div>
  );
};

export default PharmacistDashboard;
