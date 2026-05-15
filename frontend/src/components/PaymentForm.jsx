import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { loadScript } from "../utils/razorpayUtils";

const PaymentForm = ({ prescriptionId, onClose, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [prescriptionDetails, setPrescriptionDetails] = useState(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    const loadRazorpayScript = async () => {
      if (!window.Razorpay) {
        const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
        if (res) {
          setScriptLoaded(true);
          console.log("Razorpay script loaded successfully");
        } else {
          toast.error("Failed to load Razorpay script. Please refresh and try again.");
        }
      } else {
        setScriptLoaded(true);
      }
    };

    loadRazorpayScript();

    // Fetch prescription details to show breakdown
    const fetchPrescriptionDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:3030/api/v1/prescriptions/${prescriptionId}`, { withCredentials: true });
        setPrescriptionDetails(response.data.prescription);
      } catch (error) {
        console.error("Failed to fetch prescription details:", error);
      }
    };

    fetchPrescriptionDetails();
  }, [prescriptionId]);

  const handlePayment = async () => {
    setLoading(true);
    try {
      // Create Razorpay order
      const { data: orderData } = await axios.post(
        "http://localhost:3030/api/v1/prescriptions/create-order",
        { prescriptionId },
        { withCredentials: true }
      );

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID, // Add this to your .env
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Hospital Management",
        description: "Medicine Payment",
        order_id: orderData.order.id,
        handler: async function (response) {
          try {
            // Verify payment
            await axios.post(
              "http://localhost:3030/api/v1/prescriptions/verify-payment",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );
            toast.success("Payment successful!");
            onPaymentSuccess();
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

  // Calculate medicine cost and consultation fee
  const medicineCost = prescriptionDetails ? prescriptionDetails.medicines.reduce((total, med) => total + (med.price * med.quantity), 0) : 0;
  const consultationFee = 1000;
  const totalAmount = prescriptionDetails ? prescriptionDetails.totalCost : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Complete Payment</h2>

        {prescriptionDetails && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Payment Breakdown:</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Medicines:</span>
                <span>₹{medicineCost}</span>
              </div>
              <div className="flex justify-between">
                <span>Consultation Fee:</span>
                <span>₹{consultationFee}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Total:</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>
          </div>
        )}

        <p className="mb-4">Click the button below to proceed with Razorpay payment.</p>
        <div className="flex gap-2">
          <button
            onClick={handlePayment}
            disabled={loading || !scriptLoaded}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400 flex-1"
          >
            {loading ? "Processing..." : scriptLoaded ? "Pay Now" : "Loading Payment Gateway..."}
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

export default PaymentForm;
