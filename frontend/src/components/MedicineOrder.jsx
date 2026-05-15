import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const MedicineOrder = ({ appointmentId, onClose }) => {
  const [prescription, setPrescription] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (appointmentId) {
      fetchPrescription();
    }
  }, [appointmentId]);

  useEffect(() => {
    const loadRazorpayScript = () => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        console.log("Razorpay script loaded");
      };
      document.body.appendChild(script);
    };

    if (!window.Razorpay) {
      loadRazorpayScript();
    }
  }, []);

  const fetchPrescription = async () => {
    try {
      const { data } = await axios.get(`http://localhost:3030/api/v1/prescriptions/${appointmentId}`, {
        withCredentials: true,
      });
      setPrescription(data.prescription);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch prescription details");
      onClose();
    }
  };

  const handlePayment = async () => {
    if (!deliveryAddress.trim()) {
      toast.error("Please enter delivery address");
      return;
    }

    setLoading(true);
    try {
      // Create medicine order
      const { data: orderData } = await axios.post(
        "http://localhost:3030/api/v1/medicine-orders/create",
        { prescriptionId: prescription._id, deliveryAddress },
        { withCredentials: true }
      );

      // Pay for the order
      const { data: paymentData } = await axios.post(
        "http://localhost:3030/api/v1/medicine-orders/pay",
        { orderId: orderData.medicineOrder._id },
        { withCredentials: true }
      );

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: paymentData.order.amount,
        currency: paymentData.order.currency,
        name: "Hospital Management",
        description: "Medicine Order Payment",
        order_id: paymentData.order.id,
        handler: async function (response) {
          try {
            // Verify payment
            await axios.post(
              "http://localhost:3030/api/v1/medicine-orders/verify-payment",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );
            toast.success("Payment successful! Medicine order placed.");
            onClose();
          } catch (error) {
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: "Patient Name", // You can get this from context or props
          email: "patient@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to initiate payment");
    } finally {
      setLoading(false);
    }
  };

  if (!prescription) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">Order Medicines</h2>

        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Prescription Details</h3>
          <div className="bg-gray-50 p-3 rounded">
            <p><strong>Doctor:</strong> Dr. {prescription.doctorId.firstName} {prescription.doctorId.lastName}</p>
            <p><strong>Date:</strong> {new Date(prescription.createdAt).toLocaleDateString()}</p>
            <p><strong>Total Amount:</strong> ₹{prescription.totalCost}</p>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Medicines</h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {prescription.medicines.map((medicine, index) => (
              <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                <div>
                  <span className="font-medium">{medicine.name}</span>
                  <span className="text-gray-600 ml-2">
                    - {medicine.quantity} units @ ₹{medicine.price} each
                  </span>
                  {medicine.dosage && (
                    <span className="text-blue-600 ml-2">({medicine.dosage})</span>
                  )}
                </div>
                <span className="font-medium">₹{medicine.price * medicine.quantity}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Delivery Address</label>
          <textarea
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            className="w-full p-2 border rounded"
            rows="3"
            placeholder="Enter your complete delivery address"
            required
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={handlePayment}
            disabled={loading || !deliveryAddress.trim()}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400 flex-1"
          >
            {loading ? "Processing Payment..." : "Pay & Order"}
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

export default MedicineOrder;
