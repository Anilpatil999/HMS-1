import axios from "axios";
import React, { useContext, useEffect, useState, useRef } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Context } from "../main";
import { MdCheckCircle, MdCancel, MdPrint, MdPayment } from "react-icons/md";
import { useReactToPrint } from "react-to-print";
import { loadScript } from "../utils/razorpayUtils";

const PrescriptionManagement = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const receiptRef = useRef();

  const { isPharmacistAuth, pharmacist } = useContext(Context);

  // Print receipt
  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    onAfterPrint: () => setSelectedPrescription(null),
  });

  // Trigger print when selectedPrescription is set
  useEffect(() => {
    if (selectedPrescription && receiptRef.current) {
      handlePrint();
    }
  }, [selectedPrescription, handlePrint]);

  // Get all prescriptions
  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/prescriptions/pharmacist/all",
          { withCredentials: true }
        );
        setPrescriptions(data.prescriptions);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch prescriptions");
      } finally {
        setLoading(false);
      }
    };
    if (isPharmacistAuth && pharmacist?.role === "Pharmacist") {
      fetchPrescriptions();
    }
  }, [isPharmacistAuth, pharmacist]);

  // Update prescription status
  const updatePrescriptionStatus = async (prescriptionId, status) => {
    try {
      const { data } = await axios.put(
        `http://localhost:3030/api/v1/prescriptions/pharmacist/update-status/${prescriptionId}`,
        { status },
        { withCredentials: true }
      );
      setPrescriptions(prescriptions.map(pres =>
        pres._id === prescriptionId ? { ...pres, status } : pres
      ));
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update prescription status");
    }
  };

  // Handle Razorpay payment
  const handlePayment = async (prescription) => {
    try {
      // Load Razorpay script
      const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      if (!res) {
        toast.error("Razorpay SDK failed to load. Are you online?");
        return;
      }

      const { data } = await axios.post(
        "http://localhost:3030/api/v1/prescriptions/pharmacist/create-order",
        { prescriptionId: prescription._id },
        { withCredentials: true }
      );

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: prescription.totalCost * 100,
        currency: "INR",
        name: "Hospital Management System",
        description: `Payment for Prescription #${prescription._id.slice(-8)}`,
        order_id: data.order.id,
        handler: async (response) => {
          try {
            await axios.post(
              "http://localhost:3030/api/v1/prescriptions/pharmacist/verify-payment",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );
            toast.success("Payment successful!");
            setPrescriptions(prescriptions.map(pres =>
              pres._id === prescription._id ? { ...pres, status: 'Paid' } : pres
            ));
          } catch (error) {
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: `${prescription.patientId?.firstName} ${prescription.patientId?.lastName}`,
          email: prescription.patientId?.email,
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error("Failed to initiate payment");
    }
  };

  // Generate receipt for printing
  const generateReceipt = (prescription) => {
    setSelectedPrescription(prescription);
  };

  if (!isPharmacistAuth) {
    return <Navigate to="/login" />;
  }

  if (pharmacist?.role !== "Pharmacist") {
    return <Navigate to="/dashboard" />;
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Prescription Management</h1>
        <p className="text-gray-600 mt-2">View and manage patient prescriptions</p>
      </div>

      {/* Prescriptions List */}
      <div className="space-y-6">
        {prescriptions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500 text-lg">No prescriptions found</p>
          </div>
        ) : (
          prescriptions.map((prescription) => (
            <div key={prescription._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">
                    Prescription #{prescription._id.slice(-8)}
                  </h3>
                  <p className="text-gray-600">
                    Patient: {prescription.patientId?.firstName} {prescription.patientId?.lastName}
                  </p>
                  <p className="text-gray-600">
                    Doctor: {prescription.doctorId?.firstName} {prescription.doctorId?.lastName}
                  </p>
                  <p className="text-gray-600">
                    Date: {new Date(prescription.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    prescription.status === 'Prescribed'
                      ? 'bg-yellow-100 text-yellow-800'
                      : prescription.status === 'Paid'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {prescription.status}
                  </span>
                  <p className="text-gray-800 font-semibold mt-2">
                    Total: ₹{prescription.totalCost}
                  </p>
                </div>
              </div>

              {/* Medicines */}
              <div className="mb-4">
                <h4 className="text-lg font-medium text-gray-800 mb-2">Medicines</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  {prescription.medicines.map((med, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                      <div>
                        <p className="font-medium text-gray-800">{med.name}</p>
                        <p className="text-sm text-gray-600">
                          Quantity: {med.quantity} | Dosage: {med.dosage}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-800">₹{med.price * med.quantity}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {prescription.status === 'Prescribed' && (
                  <>
                    <button
                      onClick={() => handlePayment(prescription)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
                    >
                      <MdPayment size={20} />
                      Pay with Razorpay
                    </button>
                    <button
                      onClick={() => updatePrescriptionStatus(prescription._id, 'Paid')}
                      className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center gap-2"
                    >
                      <MdCheckCircle size={20} />
                      Mark as Paid
                    </button>
                    <button
                      onClick={() => updatePrescriptionStatus(prescription._id, 'Cancelled')}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 flex items-center gap-2"
                    >
                      <MdCancel size={20} />
                      Cancel Prescription
                    </button>
                  </>
                )}
                {prescription.status === 'Paid' && (
                  <button
                    onClick={() => generateReceipt(prescription)}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 flex items-center gap-2"
                  >
                    <MdPrint size={20} />
                    Print Receipt
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Hidden Receipt for Printing */}
      {selectedPrescription && (
        <div ref={receiptRef} className="hidden print:block print:p-8 print:bg-white">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gray-800">Hospital Management System</h1>
              <p className="text-gray-600">Pharmacy Receipt</p>
            </div>

            <div className="border-t border-b border-gray-300 py-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-800">Patient Details</h3>
                  <p className="text-sm text-gray-600">
                    Name: {selectedPrescription.patientId?.firstName} {selectedPrescription.patientId?.lastName}
                  </p>
                  <p className="text-sm text-gray-600">
                    Email: {selectedPrescription.patientId?.email}
                  </p>
                  <p className="text-sm text-gray-600">
                    Phone: {selectedPrescription.patientId?.phone}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Prescription Details</h3>
                  <p className="text-sm text-gray-600">
                    Prescription ID: #{selectedPrescription._id.slice(-8)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Date: {new Date(selectedPrescription.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    Doctor: {selectedPrescription.doctorId?.firstName} {selectedPrescription.doctorId?.lastName}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-4">Medicines</h3>
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-300 px-4 py-2 text-left">Medicine</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Dosage</th>
                    <th className="border border-gray-300 px-4 py-2 text-center">Quantity</th>
                    <th className="border border-gray-300 px-4 py-2 text-right">Price</th>
                    <th className="border border-gray-300 px-4 py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedPrescription.medicines.map((med, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-4 py-2">{med.name}</td>
                      <td className="border border-gray-300 px-4 py-2">{med.dosage}</td>
                      <td className="border border-gray-300 px-4 py-2 text-center">{med.quantity}</td>
                      <td className="border border-gray-300 px-4 py-2 text-right">₹{med.price}</td>
                      <td className="border border-gray-300 px-4 py-2 text-right">₹{med.price * med.quantity}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100">
                    <td colSpan="4" className="border border-gray-300 px-4 py-2 text-right font-semibold">
                      Medicines Total
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right font-semibold">
                      ₹{selectedPrescription.medicines.reduce((total, med) => total + (med.price * med.quantity), 0)}
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td colSpan="4" className="border border-gray-300 px-4 py-2 text-right font-semibold">
                      Doctor Consultation Fee
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right font-semibold">
                      ₹1000
                    </td>
                  </tr>
                  <tr className="bg-blue-50">
                    <td colSpan="4" className="border border-gray-300 px-4 py-2 text-right font-bold text-blue-800">
                      Grand Total
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right font-bold text-blue-800">
                      ₹{selectedPrescription.totalCost}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="text-center mb-6">
              <p className="text-sm text-gray-600">Payment Status: <span className="font-semibold text-green-600">Paid</span></p>
              <p className="text-sm text-gray-600">
                Payment ID: {selectedPrescription.razorpayPaymentId || 'N/A'}
              </p>
            </div>

            <div className="border-t border-gray-300 pt-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm text-gray-600">Thank you for choosing our pharmacy!</p>
                  <p className="text-xs text-gray-500 mt-2">This is a computer-generated receipt.</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-800">Pharmacist Signature</p>
                  <div className="mt-4 border-b border-gray-400 w-32 ml-auto"></div>
                  <p className="text-xs text-gray-600 mt-1">Digital Signature</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrescriptionManagement;
