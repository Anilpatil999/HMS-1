import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const PrescriptionForm = ({ appointment, onClose, onPrescriptionCreated }) => {
  const [medicines, setMedicines] = useState([]);
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:3030/api/v1/prescriptions/medicines/${appointment.department}`,
        { withCredentials: true }
      );
      setMedicines(data.medicines);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch medicines");
    }
  };

  const handleAddMedicine = (medicine) => {
    const existing = selectedMedicines.find(m => m.medicineId === medicine._id);
    if (existing) {
      setSelectedMedicines(prev =>
        prev.map(m =>
          m.medicineId === medicine._id
            ? { ...m, quantity: m.quantity + 1 }
            : m
        )
      );
    } else {
      setSelectedMedicines(prev => [
        ...prev,
        {
          medicineId: medicine._id,
          name: medicine.name,
          quantity: 1,
          price: medicine.price,
          dosage: "",
        },
      ]);
    }
  };

  const handleQuantityChange = (medicineId, quantity) => {
    if (quantity < 1) return;
    setSelectedMedicines(prev =>
      prev.map(m =>
        m.medicineId === medicineId ? { ...m, quantity } : m
      )
    );
  };

  const handleDosageChange = (medicineId, dosage) => {
    setSelectedMedicines(prev =>
      prev.map(m =>
        m.medicineId === medicineId ? { ...m, dosage } : m
      )
    );
  };

  const handleRemoveMedicine = (medicineId) => {
    setSelectedMedicines(prev => prev.filter(m => m.medicineId !== medicineId));
  };

  const calculateTotal = () => {
    return selectedMedicines.reduce((total, med) => total + med.price * med.quantity, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedMedicines.length === 0) {
      toast.error("Please select at least one medicine");
      return;
    }
    if (selectedMedicines.some(m => !m.dosage.trim())) {
      toast.error("Please provide dosage for all selected medicines");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post(
        "http://localhost:3030/api/v1/prescriptions/create",
        {
          appointmentId: appointment._id,
          medicines: selectedMedicines.map(m => ({
            medicineId: m.medicineId,
            quantity: m.quantity,
            dosage: m.dosage,
          })),
        },
        { withCredentials: true }
      );
      toast.success("Prescription created successfully");
      onPrescriptionCreated(data.prescription);
      onClose();
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to create prescription";
      toast.error(errorMessage);
      // Do not close the modal on error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">Create Prescription</h2>
        <p className="mb-4">
          Patient: {appointment.firstName} {appointment.lastName} | Department: {appointment.department}
        </p>

        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Available Medicines</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
            {medicines.map((medicine) => (
              <button
                key={medicine._id}
                onClick={() => handleAddMedicine(medicine)}
                className="bg-blue-100 hover:bg-blue-200 p-2 rounded text-left"
              >
                <div className="font-medium">{medicine.name}</div>
                <div className="text-sm text-gray-600">₹{medicine.price} - {medicine.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Selected Medicines</h3>
          {selectedMedicines.length === 0 ? (
            <p className="text-gray-500">No medicines selected</p>
          ) : (
            <div className="space-y-2">
              {selectedMedicines.map((med) => (
                <div key={med.medicineId} className="bg-gray-100 p-2 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{med.name}</span>
                    <button
                      onClick={() => handleRemoveMedicine(med.medicineId)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <div>
                      Quantity:
                      <input
                        type="number"
                        min="1"
                        value={med.quantity}
                        onChange={(e) => handleQuantityChange(med.medicineId, parseInt(e.target.value))}
                        className="w-16 mx-2 px-1 border rounded"
                      />
                    </div>
                    <div>
                      Dosage:
                      <input
                        type="text"
                        value={med.dosage}
                        onChange={(e) => handleDosageChange(med.medicineId, e.target.value)}
                        placeholder="e.g., 1 tablet twice daily"
                        className="mx-2 px-2 border rounded"
                      />
                    </div>
                    <div>₹{med.price * med.quantity}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-4">
          <h3 className="text-lg font-semibold">Total Cost: ₹{calculateTotal()}</h3>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleSubmit}
            disabled={loading || selectedMedicines.length === 0}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
          >
            {loading ? "Creating..." : "Create Prescription"}
          </button>
          <button
            onClick={onClose}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionForm;
