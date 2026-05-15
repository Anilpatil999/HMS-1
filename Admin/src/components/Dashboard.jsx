import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Context } from "../main";
import { GoCheckCircleFill } from "react-icons/go";
import { AiFillCloseCircle } from "react-icons/ai";
import { MdDelete } from "react-icons/md";

const Dashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  // Fetch appointments and doctors
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/appointments/get-all-appointment",
          { withCredentials: true }
        );
        setAppointments(data.appointment);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load appointments");
      }
    };

    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/user/get-all-doctor",
          { withCredentials: true }
        );
        setDoctors(data.doctor);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load doctors");
      }
    };

    fetchAppointments();
    fetchDoctors();
  }, []);

  // Update appointment status
  const handleStatus = async (appointmentId, status) => {
    try {
      const { data } = await axios.put(
        `http://localhost:3030/api/v1/appointments/update-status-appointment/${appointmentId}`,
        { status },
        { withCredentials: true }
      );

      setAppointments((prev) =>
        prev.map((apt) =>
          apt._id === appointmentId ? { ...apt, status } : apt
        )
      );

      toast.success(data.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update status");
    }
  };

  // Delete appointment
  const handleDelete = async (appointmentId) => {
    try {
      const { data } = await axios.delete(
        `http://localhost:3030/api/v1/appointments/delete-appointment/${appointmentId}`,
        { withCredentials: true }
      );

      setAppointments((prev) =>
        prev.filter((apt) => apt._id !== appointmentId)
      );

      toast.success(data.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
    }
  };

  const { isAuthenticated } = useContext(Context);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="flex flex-col gap-5 mx-4 md:mx-20 bg-gray-100 p-4 md:p-10 min-h-screen rounded-lg">

      {/* Summary Cards */}
      <div className="flex flex-col md:flex-row gap-5 min-h-[30vh]">

        {/* Welcome Card */}
        <div className="flex flex-1 items-center bg-gradient-to-r from-blue-300 to-blue-200 rounded-xl p-6 shadow-md">
          <div className="flex-1">
            <div className="flex items-center text-3xl font-bold mb-3">
              <span>Hello,</span>
              <span className="text-pink-600 ml-2">Admin</span>
            </div>
            <p className="text-gray-700 leading-relaxed">
              Welcome to your Admin Dashboard. <br />
              Here you can manage appointments and doctors.
            </p>
          </div>
        </div>

        {/* Appointments Count */}
        <div className="flex flex-1 bg-blue-600 text-white flex-col justify-center items-center rounded-xl p-6 shadow-md">
          <p className="text-xl md:text-2xl font-semibold">Total Appointments</p>
          <h1 className="text-4xl font-bold mt-2">{appointments.length}</h1>
        </div>

        {/* Doctors Count */}
        <div className="flex flex-1 bg-pink-200 text-pink-700 flex-col justify-center items-center rounded-xl p-6 shadow-md">
          <p className="text-xl md:text-2xl font-semibold">Registered Doctors</p>
          <h1 className="text-4xl font-bold mt-2">{doctors.length}</h1>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-xl p-6 shadow-md h-[65vh] overflow-y-auto">
        <h4 className="text-2xl font-semibold text-center text-gray-800 mb-6">
          Appointments
        </h4>

        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full bg-white shadow-sm rounded-lg">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-3">Patient</th>
                <th className="py-3">Date</th>
                <th className="py-3">Doctor</th>
                <th className="py-3">Department</th>
                <th className="py-3">Status</th>
                <th className="py-3">Visited</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {appointments.length > 0 ? (
                appointments.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-gray-100 transition-all border-b"
                  >
                    <td className="py-3 text-center">
                      {item.firstName} {item.lastName}
                    </td>

                    <td className="py-3 text-center">
                      {item.appointment_date.substring(0, 10)}
                    </td>

                    <td className="py-3 text-center">
                      {item.doctor?.firstName} {item.doctor?.lastName}
                    </td>

                    <td className="py-3 text-center">{item.department}</td>

                    <td className="py-3 text-center">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleStatus(item._id, e.target.value)
                        }
                        className={`w-full font-semibold text-center bg-transparent outline-none
                          ${
                            item.status === "Pending"
                              ? "text-yellow-500"
                              : item.status === "Accepted"
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                      >
                        <option value="Pending" className="text-yellow-500">
                          Pending
                        </option>
                        <option value="Accepted" className="text-green-600">
                          Accepted
                        </option>
                        <option value="Rejected" className="text-red-500">
                          Rejected
                        </option>
                      </select>
                    </td>

                    <td className="py-3 text-center">
                      {item.hasVisited ? (
                        <GoCheckCircleFill className="text-green-500 text-2xl mx-auto" />
                      ) : (
                        <AiFillCloseCircle className="text-red-500 text-3xl mx-auto" />
                      )}
                    </td>

                    <td className="py-3 text-center">
                      <MdDelete
                        size={22}
                        className="mx-auto text-red-600 cursor-pointer hover:text-red-800 transition"
                        onClick={() => handleDelete(item._id)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center text-gray-600 py-5 font-medium"
                  >
                    No Registered Patients Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
