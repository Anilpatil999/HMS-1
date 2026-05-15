import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const DoctorAppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    const fetchAppointmentHistory = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/appointments/doctor-history",
          { withCredentials: true }
        );
        setAppointments(data.appointments || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch appointment history");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointmentHistory();
  }, []);

  const filteredAppointments = appointments
    .filter((appointment) => {
      const matchesSearch =
        appointment.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appointment.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appointment.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesMonth = selectedMonth === "" || new Date(appointment.appointment_date).getMonth() + 1 === parseInt(selectedMonth);

      return matchesSearch && matchesMonth;
    })
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.appointment_date) - new Date(a.appointment_date);
      } else if (sortBy === "patient") {
        return a.firstName.localeCompare(b.firstName);
      }
      return 0;
    });

  const handleViewDetails = (appointment) => {
    setSelectedAppointment(appointment);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading appointment history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Appointment History</h2>

      {/* Search, Sort, and Month Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by patient name or diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-gray-600 font-medium">Month:</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Months</option>
            <option value="1">January</option>
            <option value="2">February</option>
            <option value="3">March</option>
            <option value="4">April</option>
            <option value="5">May</option>
            <option value="6">June</option>
            <option value="7">July</option>
            <option value="8">August</option>
            <option value="9">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
            <option value="12">December</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-gray-600 font-medium">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="date">Date</option>
            <option value="patient">Patient Name</option>
          </select>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No appointment history found</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-blue-50 border-b-2 border-blue-100">
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Date</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Patient</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Diagnosis</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Prescription</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appointment) => (
                <tr key={appointment._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 text-gray-800">
                    {new Date(appointment.appointment_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-gray-800 font-medium">
                    {appointment.firstName} {appointment.lastName}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    {appointment.diagnosis || "N/A"}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    {appointment.prescription ? "Yes" : "No"}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleViewDetails(appointment)}
                      className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-blue-600">Appointment Details</h3>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-gray-700">Patient Information</h4>
                  <p className="text-gray-600"><span className="font-medium">Name:</span> {selectedAppointment.firstName} {selectedAppointment.lastName}</p>
                  <p className="text-gray-600"><span className="font-medium">Email:</span> {selectedAppointment.email}</p>
                  <p className="text-gray-600"><span className="font-medium">Phone:</span> {selectedAppointment.phone}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700">Appointment Details</h4>
                  <p className="text-gray-600"><span className="font-medium">Date:</span> {new Date(selectedAppointment.appointment_date).toLocaleDateString()}</p>
                  <p className="text-gray-600"><span className="font-medium">Department:</span> {selectedAppointment.department}</p>
                  <p className="text-gray-600"><span className="font-medium">Status:</span> {selectedAppointment.status}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700">Diagnosis</h4>
                <p className="text-gray-600">{selectedAppointment.diagnosis || "No diagnosis recorded"}</p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700">Prescription</h4>
                {selectedAppointment.prescription ? (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-600 whitespace-pre-line">{selectedAppointment.prescription}</p>
                  </div>
                ) : (
                  <p className="text-gray-600">No prescription provided</p>
                )}
              </div>

              {selectedAppointment.remarks && (
                <div>
                  <h4 className="font-semibold text-gray-700">Remarks</h4>
                  <p className="text-gray-600">{selectedAppointment.remarks}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointmentHistory;
