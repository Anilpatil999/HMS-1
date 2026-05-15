import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const DoctorOverview = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todaysAppointments: 0,
    pendingAppointments: 0,
    totalPrescriptions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/user/doctor-stats",
          { withCredentials: true }
        );
        setStats(data.stats);
        setChartData(data.chartData || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch stats");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const pieData = [
    { name: 'Total Patients', value: stats.totalPatients, color: '#8884d8' },
    { name: 'Today\'s Appointments', value: stats.todaysAppointments, color: '#82ca9d' },
    { name: 'Pending Appointments', value: stats.pendingAppointments, color: '#ffc658' },
    { name: 'Total Prescriptions', value: stats.totalPrescriptions, color: '#ff7300' },
  ];

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-slide-up">
        <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
          <h3 className="text-3xl font-bold text-blue-600">{stats.totalPatients}</h3>
          <p className="text-gray-600 font-medium">Total Patients</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
          <h3 className="text-3xl font-bold text-green-600">{stats.todaysAppointments}</h3>
          <p className="text-gray-600 font-medium">Today's Appointments</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
          <h3 className="text-3xl font-bold text-purple-600">{stats.pendingAppointments}</h3>
          <p className="text-gray-600 font-medium">Pending Appointments</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer">
          <h3 className="text-3xl font-bold text-orange-600">{stats.totalPrescriptions}</h3>
          <p className="text-gray-600 font-medium">Total Prescriptions</p>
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
          <h3 className="text-xl font-bold mb-4 text-blue-600">Statistics Overview</h3>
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
    </div>
  );
};

export default DoctorOverview;
