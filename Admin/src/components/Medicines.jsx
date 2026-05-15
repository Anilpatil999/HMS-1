import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Context } from "../main";
import { MdDelete, MdEdit } from "react-icons/md";
import { IoMdAdd } from "react-icons/io";

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    price: "",
    description: "",
    stock: "",
  });

  const { isAuthenticated } = useContext(Context);

  // Get all medicines
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/medicines/all",
          { withCredentials: true }
        );
        setMedicines(data.medicines);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch medicines");
      }
    };
    if (isAuthenticated) {
      fetchMedicines();
    }
  }, [isAuthenticated]);

  // Handle form input changes
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Add new medicine
  const handleAddMedicine = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(
        "http://localhost:3030/api/v1/medicines/add",
        formData,
        { withCredentials: true }
      );
      setMedicines([...medicines, data.medicine]);
      setShowAddForm(false);
      setFormData({ name: "", department: "", price: "", description: "", stock: "" });
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add medicine");
    }
  };

  // Edit medicine
  const handleEditMedicine = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.put(
        `http://localhost:3030/api/v1/medicines/update/${selectedMedicine._id}`,
        formData,
        { withCredentials: true }
      );
      setMedicines(medicines.map(med => med._id === selectedMedicine._id ? data.medicine : med));
      setShowEditForm(false);
      setSelectedMedicine(null);
      setFormData({ name: "", department: "", price: "", description: "", stock: "" });
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update medicine");
    }
  };

  // Delete medicine
  const handleDeleteMedicine = async (medicineId) => {
    if (!window.confirm("Are you sure you want to delete this medicine?")) return;
    try {
      const { data } = await axios.delete(
        `http://localhost:3030/api/v1/medicines/delete/${medicineId}`,
        { withCredentials: true }
      );
      setMedicines(medicines.filter(med => med._id !== medicineId));
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete medicine");
    }
  };

  // Open edit form
  const openEditForm = (medicine) => {
    setSelectedMedicine(medicine);
    setFormData({
      name: medicine.name,
      department: medicine.department,
      price: medicine.price,
      description: medicine.description,
      stock: medicine.stock,
    });
    setShowEditForm(true);
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="flex flex-col gap-5 mx-4 md:mx-20 bg-gray-100 p-4 md:p-10 h-screen rounded-lg">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Medicine Management</h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 flex items-center gap-2"
        >
          <IoMdAdd size={20} />
          Add Medicine
        </button>
      </div>

      <div className="bg-white rounded-lg p-5 md:p-10 h-auto md:h-[80vh] overflow-y-auto">
        <table className="min-w-full bg-white shadow-md rounded-lg">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="py-3 px-4 text-left">Name</th>
              <th className="py-3 px-4 text-left">Department</th>
              <th className="py-3 px-4 text-left">Price</th>
              <th className="py-3 px-4 text-left">Stock</th>
              <th className="py-3 px-4 text-left">Description</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {medicines && medicines.length > 0 ? (
              medicines.map((medicine) => (
                <tr key={medicine._id} className="hover:bg-gray-50 border-b">
                  <td className="py-3 px-4">{medicine.name}</td>
                  <td className="py-3 px-4">{medicine.department}</td>
                  <td className="py-3 px-4">₹{medicine.price}</td>
                  <td className="py-3 px-4">{medicine.stock}</td>
                  <td className="py-3 px-4 max-w-xs truncate">{medicine.description}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex justify-center gap-2">
                      <MdEdit
                        size={20}
                        className="text-blue-600 cursor-pointer hover:text-blue-800"
                        onClick={() => openEditForm(medicine)}
                      />
                      <MdDelete
                        size={20}
                        className="text-red-600 cursor-pointer hover:text-red-800"
                        onClick={() => handleDeleteMedicine(medicine._id)}
                      />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-8 text-center text-gray-500">
                  No medicines found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Medicine Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">Add New Medicine</h2>
            <form onSubmit={handleAddMedicine}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="General Medicine">General Medicine</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="ENT">ENT</option>
                  <option value="Gastroenterology">Gastroenterology</option>
                  <option value="Endocrinology">Endocrinology</option>
                  <option value="Pulmonology">Pulmonology</option>
                  <option value="Psychiatry">Psychiatry</option>
                  <option value="Hematology">Hematology</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Price</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Stock</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  rows="3"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 flex-1"
                >
                  Add Medicine
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setFormData({ name: "", department: "", price: "", description: "", stock: "" });
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Medicine Modal */}
      {showEditForm && selectedMedicine && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">Edit Medicine</h2>
            <form onSubmit={handleEditMedicine}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="General Medicine">General Medicine</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="ENT">ENT</option>
                  <option value="Gastroenterology">Gastroenterology</option>
                  <option value="Endocrinology">Endocrinology</option>
                  <option value="Pulmonology">Pulmonology</option>
                  <option value="Psychiatry">Psychiatry</option>
                  <option value="Hematology">Hematology</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Price</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Stock</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  min="0"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md"
                  rows="3"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 flex-1"
                >
                  Update Medicine
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditForm(false);
                    setSelectedMedicine(null);
                    setFormData({ name: "", department: "", price: "", description: "", stock: "" });
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Medicines;
