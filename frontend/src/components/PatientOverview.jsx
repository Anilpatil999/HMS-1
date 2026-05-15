import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const PatientOverview = () => {
  const [stats, setStats] = useState({
    totalAppointments: 0,
    pastVisits: 0,
    availableDoctors: 0,
    medicineHistoryCount: 0,
    recentNotifications: [],
    upcomingAppointments: [],
    recentBills: [],
  });
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentAppointments, setRecentAppointments] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/patient/stats",
          { withCredentials: true }
        );
        setStats(data.stats);
        setChartData(data.chartData || []);
        setRecentAppointments(data.recentAppointments || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch stats");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const pieData = [
    { name: 'Total Appointments', value: stats.totalAppointments, color: '#8884d8' },
    { name: 'Past Visits', value: stats.pastVisits, color: '#82ca9d' },
    { name: 'Available Doctors', value: stats.availableDoctors, color: '#ffc658' },
  ];

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-lg p-6 text-center">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-300 rounded mb-4"></div>
            <div className="h-32 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
        <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
          <h3 className="text-3xl font-bold text-blue-600">{stats.totalAppointments}</h3>
          <p className="text-gray-600 font-medium">Total Appointments</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
          <h3 className="text-3xl font-bold text-green-600">{stats.pastVisits}</h3>
          <p className="text-gray-600 font-medium">Past Visits</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
          <h3 className="text-3xl font-bold text-purple-600">{stats.availableDoctors}</h3>
          <p className="text-gray-600 font-medium">Available Doctors</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
          <h3 className="text-xl font-bold mb-4 text-blue-600">Monthly Appointments</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="appointments" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
          <h3 className="text-xl font-bold mb-4 text-blue-600">Overview Statistics</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
        <h2 className="text-2xl font-bold mb-6 text-blue-600">Recent Appointments</h2>
        {recentAppointments.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No recent appointments</p>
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
                {recentAppointments.slice(0, 5).map((appointment) => (
                  <tr key={appointment._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4 text-gray-800">
                      {new Date(appointment.appointment_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-gray-800">{appointment.department}</td>
                    <td className="px-6 py-4 text-gray-800">
                      Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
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
                        <>
                          <button
                            onClick={() => handleOrderMedicines(appointment._id)}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                          >
                            Order Medicines
                          </button>
                          <button
                            onClick={() => handleFeedback(appointment._id, appointment.doctorId)}
                            className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                          >
                            Give Feedback
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientOverview;
