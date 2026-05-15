import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const MedicineHistory = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");

  useEffect(() => {
    const fetchMedicineHistory = async () => {
      try {
        // Assuming we have an endpoint to get patient's medicine history
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/medicine/history",
          { withCredentials: true }
        );
        setMedicines(data.medicines || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch medicine history");
      } finally {
        setLoading(false);
      }
    };

    fetchMedicineHistory();
  }, []);

  const filteredMedicines = medicines
    .filter((medicine) =>
      medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medicine.doctor.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.date) - new Date(a.date);
      } else if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

  const handleDownload = (medicineId) => {
    // Implement download functionality
    toast.info("Download functionality to be implemented");
  };

  const handlePrint = (medicineId) => {
    // Implement print functionality
    window.print();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading medicine history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Medicine History</h2>

      {/* Search and Sort */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by medicine name or doctor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-gray-600 font-medium">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="date">Date</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {filteredMedicines.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No medicine history found</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-blue-50 border-b-2 border-blue-100">
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Date</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Medicine</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Doctor</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Dosage</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Duration</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.map((medicine) => (
                <tr key={medicine._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 text-gray-800">
                    {new Date(medicine.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-gray-800 font-medium">
                    {medicine.name}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    Dr. {medicine.doctor}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    {medicine.dosage}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    {medicine.duration}
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    <button
                      onClick={() => handleDownload(medicine._id)}
                      className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      Download
                    </button>
                    <button
                      onClick={() => handlePrint(medicine._id)}
                      className="bg-green-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      Print
                    </button>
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

export default MedicineHistory;
