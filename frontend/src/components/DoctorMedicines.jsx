import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const DoctorMedicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    dosage: "",
    department: "",
    expiryDate: "",
    description: "",
    sideEffects: "",
    price: "",
  });

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:3030/api/v1/medicines",
        { withCredentials: true }
      );
      setMedicines(data.medicines || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch medicines");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMedicine) {
        await axios.put(
          `http://localhost:3030/api/v1/medicines/update/${editingMedicine._id}`,
          formData,
          { withCredentials: true }
        );
        toast.success("Medicine updated successfully!");
      } else {
        await axios.post(
          "http://localhost:3030/api/v1/medicines/add",
          formData,
          { withCredentials: true }
        );
        toast.success("Medicine added successfully!");
      }

      fetchMedicines();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save medicine");
    }
  };

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);
    setFormData({
      name: medicine.name,
      dosage: medicine.dosage,
      department: medicine.department,
      expiryDate: medicine.expiryDate ? medicine.expiryDate.split('T')[0] : '',
      description: medicine.description,
      sideEffects: medicine.sideEffects,
      price: medicine.price,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (medicineId) => {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      try {
        await axios.delete(
          `http://localhost:3030/api/v1/medicines/delete/${medicineId}`,
          { withCredentials: true }
        );
        toast.success("Medicine deleted successfully!");
        fetchMedicines();
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to delete medicine");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      dosage: "",
      department: "",
      expiryDate: "",
      description: "",
      sideEffects: "",
      price: "",
    });
    setEditingMedicine(null);
    setShowAddForm(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading medicines...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-blue-600">Medicines Management</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
        >
          {showAddForm ? "Cancel" : "Add New Medicine"}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingMedicine ? "Edit Medicine" : "Add New Medicine"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Dosage</label>
              <input
                type="text"
                name="dosage"
                value={formData.dosage}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Expiry Date</label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Price</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-medium mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-gray-700 font-medium mb-2">Side Effects</label>
              <textarea
                name="sideEffects"
                value={formData.sideEffects}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all duration-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
            >
              {editingMedicine ? "Update" : "Add"} Medicine
            </button>
          </div>
        </form>
      )}

      {medicines.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No medicines found</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-blue-50 border-b-2 border-blue-100">
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Name</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Dosage</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Price</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Description</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((medicine) => (
                <tr key={medicine._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 text-gray-800 font-medium">
                    {medicine.name}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    {medicine.dosage}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    ${medicine.price}
                  </td>
                  <td className="px-6 py-4 text-gray-800">
                    {medicine.description ? medicine.description.substring(0, 50) + "..." : "N/A"}
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    <button
                      onClick={() => handleEdit(medicine)}
                      className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(medicine._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      Delete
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

export default DoctorMedicines;
