import React, { useContext, useEffect, useState } from "react";
import { Context } from "../main";
import axios from "axios";
import { toast } from "react-toastify";

const PatientAppointments = ({ onFeedback }) => {
  const { isPatientAuth } = useContext(Context);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/patient/appointments",
          { withCredentials: true }
        );
        setAppointments(data.appointments || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch appointments");
      }
    };

    if (isPatientAuth) {
      fetchAppointments();
    }
  }, [isPatientAuth]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
      <h2 className="text-2xl font-bold mb-6 text-blue-600">My Appointments</h2>
      {appointments.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No appointments found</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-blue-50 border-b-2 border-blue-100">
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Date</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Department</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Doctor</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Status</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 text-gray-800">
                    {new Date(appointment.appointment_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-gray-800">{appointment.department}</td>
                  <td className="px-6 py-4 text-gray-800">
                    Dr. {appointment.doctor.firstName} {appointment.doctor.lastName}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      appointment.status === 'Accepted' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {appointment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 space-x-3">
                    {appointment.status === 'Accepted' && (
                        <button
                          onClick={() => onFeedback(appointment._id, appointment.doctor._id)}
                          className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                        >
                          Give Feedback
                        </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PatientAppointments;
