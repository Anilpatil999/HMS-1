import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import PrescriptionForm from "../components/PrescriptionForm";
import DoctorOverview from "../components/DoctorOverview";
import DoctorProfile from "../components/DoctorProfile";
import DoctorAppointmentHistory from "../components/DoctorAppointmentHistory";
import DoctorMedicines from "../components/DoctorMedicines";
import DoctorFeedback from "../components/DoctorFeedback";
import ManageAppointments from "../components/ManageAppointments";
import doctorBg from "../assets/doctor.jpg";

const DoctorDashboard = () => {
  const { isDoctorAuth, doctor, setIsDoctorAuth, setDoctor } = useContext(Context);
  const [appointments, setAppointments] = useState([]);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [prescribedAppointments, setPrescribedAppointments] = useState(new Set());

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/appointments/get-doctor-appointments",
          { withCredentials: true }
        );
        setAppointments(data.appointments);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch appointments");
      }
    };

    if (isDoctorAuth) {
      fetchAppointments();
    }
  }, [isDoctorAuth]);

  const handleUpdateStatus = async (appointmentId, status) => {
    const capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1);
    try {
      const { data } = await axios.put(
        `http://localhost:3030/api/v1/appointments/update/${appointmentId}`,
        { status: capitalizedStatus },
        { withCredentials: true }
      );
      toast.success(data.message);
      setAppointments(prev =>
        prev.map(apt => apt._id === appointmentId ? { ...apt, status: capitalizedStatus } : apt)
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleLogout = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:3030/api/v1/user/logout-doctor",
        { withCredentials: true }
      );
      toast.success(data.message);
      setIsDoctorAuth(false);
      setDoctor({});
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  const handlePrescribe = (appointment) => {
    setSelectedAppointment(appointment);
    setShowPrescriptionForm(true);
  };

  const handlePrescriptionCreated = (prescription) => {
    setPrescribedAppointments(prev => new Set([...prev, prescription.appointmentId]));
  };

  if (!isDoctorAuth) {
    return <Navigate to="/login" />;
  }

  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "profile", label: "Profile" },
    { id: "manage-appointments", label: "Manage Appointments" },
    { id: "appointments", label: "Appointment History" },
    { id: "medicines", label: "Medicines" },
    { id: "feedback", label: "Feedback" },
  ];

  return (
    <div className="min-h-screen py-20" style={{ backgroundImage: `url(${doctorBg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}>
      <div className="max-w-[1500px] mx-auto px-4">
        {/* Doctor Info */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h1 className="text-3xl font-bold text-center mb-6">Doctor Dashboard</h1>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <img
              src={doctor.docImage?.url || "/default-doctor.png"}
              alt="Doctor"
              className="w-32 h-32 rounded-full object-cover"
            />
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-semibold">
                Dr. {doctor.firstName} {doctor.lastName}
              </h2>
              <p className="text-gray-600">{doctor.doctorDepartment}</p>
              <p className="text-gray-600">{doctor.email}</p>
              <p className="text-gray-600">{doctor.phone}</p>
              <button
                onClick={handleLogout}
                className="mt-4 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-8">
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
          {activeTab === "overview" && <DoctorOverview />}
          {activeTab === "profile" && <DoctorProfile />}
          {activeTab === "manage-appointments" && (
            <ManageAppointments
              appointments={appointments}
              onUpdateStatus={handleUpdateStatus}
              onPrescribe={handlePrescribe}
              prescribedAppointments={prescribedAppointments}
            />
          )}
          {activeTab === "appointments" && <DoctorAppointmentHistory />}
          {activeTab === "medicines" && <DoctorMedicines />}
          {activeTab === "feedback" && <DoctorFeedback />}
        </div>

        {/* Prescription Form Modal */}
        {showPrescriptionForm && selectedAppointment && (
          <PrescriptionForm
            appointment={selectedAppointment}
            onClose={() => {
              setShowPrescriptionForm(false);
              setSelectedAppointment(null);
            }}
            onPrescriptionCreated={handlePrescriptionCreated}
          />
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
