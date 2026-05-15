import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import PatientProfile from "../components/PatientProfile";
import PatientAppointments from "../components/PatientAppointments";
import PrescriptionHistory from "../components/PrescriptionHistory";
import PatientOverview from "../components/PatientOverview";
import FeedbackForm from "../components/FeedbackForm";
import Notifications from "../components/Notifications";
import AppointmentForm from "../components/AppointmentFrom";
import AvailableDoctors from "../components/AvailableDoctors";
import patientBg from "../assets/patient.jpg";


const PatientDashboard = () => {
  const { isPatientAuth, patient, setIsPatientAuth, setPatient } = useContext(Context);
  const [prescriptions, setPrescriptions] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackData, setFeedbackData] = useState(null);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        // Assuming we have an endpoint to get patient's prescriptions
        // For now, we'll fetch appointments and check for prescriptions
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/patient/appointments",
          { withCredentials: true }
        );
        // Filter appointments that have prescriptions (this is a placeholder)
        setPrescriptions(data.appointments || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch prescriptions");
      }
    };

    if (isPatientAuth) {
      fetchPrescriptions();
    }
  }, [isPatientAuth]);

  const handleLogout = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:3030/api/v1/user/logout-patient",
        { withCredentials: true }
      );
      toast.success(data.message);
      setIsPatientAuth(false);
      setPatient({});
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };



  if (!isPatientAuth) {
    return <Navigate to="/login" />;
  }

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "profile", label: "Profile" },
    { id: "appointments", label: "Appointments" },
    { id: "prescriptions", label: "Prescription History" },
    { id: "available-doctors", label: "Available Doctors" },

    { id: "notifications", label: "Notifications" },
  ];



  const handleFeedback = (appointmentId, doctorId) => {
    setFeedbackData({ appointmentId, doctorId });
    setShowFeedbackForm(true);
  };

  return (
    <div className="min-h-screen py-20 animate-fade-in" style={{ backgroundImage: `url(${patientBg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}>
      <div className="max-w-[1500px] mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 hover:shadow-xl transition-all duration-300 animate-slide-up">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-blue-600">Patient Dashboard</h1>
              <p className="text-gray-600">Welcome back, {patient.firstName}!</p>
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
          {activeTab === "overview" && <PatientOverview />}

          {activeTab === "appointments" && (
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-blue-600">Appointments</h2>
                <button
                  onClick={() => setShowAppointmentForm(!showAppointmentForm)}
                  className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  {showAppointmentForm ? "View Appointments" : "Book New Appointment"}
                </button>
              </div>
              {showAppointmentForm ? <AppointmentForm patient={patient} /> : <PatientAppointments onFeedback={handleFeedback} />}
            </div>
          )}
          {activeTab === "profile" && <PatientProfile />}
          {activeTab === "prescriptions" && <PrescriptionHistory />}
          {activeTab === "available-doctors" && <AvailableDoctors />}

          {activeTab === "notifications" && <Notifications />}
        </div>

        {/* Modals */}
        {showFeedbackForm && feedbackData && (
          <FeedbackForm
            appointmentId={feedbackData.appointmentId}
            doctorId={feedbackData.doctorId}
            onClose={() => {
              setShowFeedbackForm(false);
              setFeedbackData(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
