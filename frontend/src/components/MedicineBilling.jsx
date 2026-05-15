import axios from "axios";
import React, { useContext, useEffect, useState, useRef } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Context } from "../main";
import { MdReceipt, MdSearch, MdPrint } from "react-icons/md";
import { useReactToPrint } from "react-to-print";
import { loadScript } from "../utils/razorpayUtils";

const MedicineBilling = () => {
  const [medicines, setMedicines] = useState([]);
  const [patientDetails, setPatientDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    nic: "",
    dob: "",
    gender: "",
  });
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generatedBill, setGeneratedBill] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("Online");
  const receiptRef = useRef();

  const { isPharmacistAuth, pharmacist } = useContext(Context);

  // Print receipt
  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    onAfterPrint: () => setGeneratedBill(null),
  });

  // Trigger print when generatedBill is set
  useEffect(() => {
    if (generatedBill && receiptRef.current) {
      handlePrint();
    }
  }, [generatedBill, handlePrint]);

  // Get medicines
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const medicinesRes = await axios.get("http://localhost:3030/api/v1/medicines/pharmacist/all", { withCredentials: true });
        setMedicines(medicinesRes.data.medicines);
      } catch (error) {
        toast.error("Failed to fetch medicines");
      }
    };
    if (isPharmacistAuth && pharmacist?.role === "Pharmacist") {
      fetchMedicines();
    }
  }, [isPharmacistAuth, pharmacist]);

  // Add medicine to bill
  const addMedicineToBill = (medicine) => {
    const existingMedicine = selectedMedicines.find(m => m.medicineId === medicine._id);
    if (existingMedicine) {
      setSelectedMedicines(selectedMedicines.map(m =>
        m.medicineId === medicine._id
          ? { ...m, quantity: m.quantity + 1 }
          : m
      ));
    } else {
      setSelectedMedicines([...selectedMedicines, {
        medicineId: medicine._id,
        name: medicine.name,
        quantity: 1,
        price: medicine.price,
      }]);
    }
  };

  // Update medicine quantity
  const updateQuantity = (medicineId, quantity) => {
    if (quantity <= 0) {
      setSelectedMedicines(selectedMedicines.filter(m => m.medicineId !== medicineId));
    } else {
      setSelectedMedicines(selectedMedicines.map(m =>
        m.medicineId === medicineId ? { ...m, quantity } : m
      ));
    }
  };

  // Calculate total
  const calculateTotal = () => {
    const subtotal = selectedMedicines.reduce((sum, med) => sum + (med.price * med.quantity), 0);
    const discountAmount = (subtotal * discount) / 100;
    const taxAmount = ((subtotal - discountAmount) * tax) / 100;
    return subtotal - discountAmount + taxAmount;
  };

  // Handle cash payment
  const handleCashPayment = async () => {
    if (!patientDetails.firstName || !patientDetails.lastName || !patientDetails.email || selectedMedicines.length === 0) {
      toast.error("Please fill in patient details and select at least one medicine");
      return;
    }

    setLoading(true);
    try {
      const billData = {
        patientDetails,
        medicines: selectedMedicines.map(med => ({
          medicineId: med.medicineId,
          quantity: med.quantity,
          price: med.price,
        })),
        discount,
        tax,
      };

      const { data } = await axios.post(
        "http://localhost:3030/api/v1/bills/pharmacist/generate-medicine",
        billData,
        { withCredentials: true }
      );

      // Update bill status to paid
      const verifyRes = await axios.put(
        `http://localhost:3030/api/v1/bills/pharmacist/update-status/${data.bill._id}`,
        { status: 'Paid' },
        { withCredentials: true }
      );

      toast.success("Cash payment completed successfully!");
      // Generate receipt
      setGeneratedBill({
        billId: verifyRes.data.bill._id,
        patientDetails,
        medicines: selectedMedicines,
        discount,
        tax,
        total: calculateTotal(),
        paymentId: `cash_${Date.now()}`,
        paymentMethod: "Cash",
        createdAt: new Date(),
      });
      // Reset form
      setPatientDetails({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        nic: "",
        dob: "",
        gender: "",
      });
      setSelectedMedicines([]);
      setDiscount(0);
      setTax(0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to complete cash payment");
    } finally {
      setLoading(false);
    }
  };

  // Proceed to payment
  const proceedToPayment = async () => {
    if (!patientDetails.firstName || !patientDetails.lastName || !patientDetails.email || selectedMedicines.length === 0) {
      toast.error("Please fill in patient details and select at least one medicine");
      return;
    }

    setLoading(true);
    try {
      const billData = {
        patientDetails,
        medicines: selectedMedicines.map(med => ({
          medicineId: med.medicineId,
          quantity: med.quantity,
          price: med.price,
        })),
        discount,
        tax,
      };

      // Generate the bill and create Razorpay order
      const { data } = await axios.post(
        "http://localhost:3030/api/v1/bills/pharmacist/generate-medicine",
        billData,
        { withCredentials: true }
      );

      // Load Razorpay script
      const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      if (!res) {
        toast.error("Razorpay SDK failed to load. Are you online?");
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Hospital Management System",
        description: `Medicine Bill Payment #${data.bill._id.slice(-8)}`,
        order_id: data.order.id,
        handler: async function (response) {
          try {
            const verifyRes = await axios.post(
              "http://localhost:3030/api/v1/bills/pharmacist/verify-medicine-payment",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                billId: data.bill._id
              },
              { withCredentials: true }
            );

            // Update bill status
            await axios.put(
              `http://localhost:3030/api/v1/bills/pharmacist/update-status/${data.bill._id}`,
              { status: 'Paid' },
              { withCredentials: true }
            );

            toast.success("Payment successful!");
            // Generate receipt
            setGeneratedBill({
              billId: data.bill._id,
              patientDetails,
              medicines: selectedMedicines,
              discount,
              tax,
              total: calculateTotal(),
              paymentId: response.razorpay_payment_id,
              paymentMethod: "Razorpay",
              createdAt: new Date(),
            });
            // Reset form
            setPatientDetails({
              firstName: "",
              lastName: "",
              email: "",
              phone: "",
              nic: "",
              dob: "",
              gender: "",
            });
            setSelectedMedicines([]);
            setDiscount(0);
            setTax(0);
          } catch (error) {
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: `${patientDetails.firstName} ${patientDetails.lastName}`,
          email: patientDetails.email,
          contact: patientDetails.phone,
        },
        theme: {
          color: "#3399cc",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to generate bill");
    } finally {
      setLoading(false);
    }
  };

  // Filter medicines based on search
  const filteredMedicines = medicines.filter(medicine =>
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isPharmacistAuth) {
    return <Navigate to="/login" />;
  }

  if (pharmacist?.role !== "Pharmacist") {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Medicine Billing</h1>
        <p className="text-gray-600 mt-2">Create bills for medicine purchases</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Medicine Selection */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Select Medicines</h2>

          {/* Search */}
          <div className="mb-4 relative">
            <MdSearch className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search medicines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Medicine List */}
          <div className="max-h-96 overflow-y-auto">
            {filteredMedicines.map((medicine) => (
              <div key={medicine._id} className="flex justify-between items-center p-3 border-b border-gray-200 hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-800">{medicine.name}</p>
                  <p className="text-sm text-gray-600">{medicine.department}</p>
                  <p className="text-sm font-semibold text-blue-600">₹{medicine.price}</p>
                </div>
                <button
                  onClick={() => addMedicineToBill(medicine)}
                  className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 text-sm"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Bill Summary */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Bill Summary</h2>

          {/* Patient Details */}
          <div className="mb-4">
            <h3 className="font-medium text-gray-800 mb-2">Patient Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-1 text-sm">First Name</label>
                <input
                  type="text"
                  value={patientDetails.firstName}
                  onChange={(e) => setPatientDetails({...patientDetails, firstName: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter first name"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 text-sm">Last Name</label>
                <input
                  type="text"
                  value={patientDetails.lastName}
                  onChange={(e) => setPatientDetails({...patientDetails, lastName: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter last name"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 text-sm">Email</label>
                <input
                  type="email"
                  value={patientDetails.email}
                  onChange={(e) => setPatientDetails({...patientDetails, email: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 text-sm">Phone</label>
                <input
                  type="tel"
                  value={patientDetails.phone}
                  onChange={(e) => setPatientDetails({...patientDetails, phone: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter phone number"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 text-sm">NIC</label>
                <input
                  type="text"
                  value={patientDetails.nic}
                  onChange={(e) => setPatientDetails({...patientDetails, nic: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter NIC"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 text-sm">Date of Birth</label>
                <input
                  type="date"
                  value={patientDetails.dob}
                  onChange={(e) => setPatientDetails({...patientDetails, dob: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-gray-700 mb-1 text-sm">Gender</label>
                <select
                  value={patientDetails.gender}
                  onChange={(e) => setPatientDetails({...patientDetails, gender: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Selected Medicines */}
          <div className="mb-4">
            <h3 className="font-medium text-gray-800 mb-2">Selected Medicines</h3>
            {selectedMedicines.length === 0 ? (
              <p className="text-gray-500 text-sm">No medicines selected</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedMedicines.map((med) => (
                  <div key={med.medicineId} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">{med.name}</p>
                      <p className="text-sm text-gray-600">₹{med.price} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(med.medicineId, med.quantity - 1)}
                        className="bg-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-400"
                      >
                        -
                      </button>
                      <span className="font-medium">{med.quantity}</span>
                      <button
                        onClick={() => updateQuantity(med.medicineId, med.quantity + 1)}
                        className="bg-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-400"
                      >
                        +
                      </button>
                      <span className="font-semibold text-gray-800 ml-2">
                        ₹{med.price * med.quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Discount and Tax */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-gray-700 mb-2">Discount (%)</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                max="100"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Tax (%)</label>
              <input
                type="number"
                value={tax}
                onChange={(e) => setTax(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                max="100"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="mb-4">
            <h3 className="font-medium text-gray-800 mb-2">Payment Method</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="Online"
                    checked={paymentMethod === "Online"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Razorpay Payment</span>
                </label>
              </div>
              <div>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="Cash"
                    checked={paymentMethod === "Cash"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Cash Payment</span>
                </label>
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Total Amount:</span>
              <span className="text-blue-600">₹{calculateTotal().toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Integration */}
          <div className="mt-4">
            {paymentMethod === "Online" ? (
              <button
                onClick={proceedToPayment}
                disabled={loading || !patientDetails.firstName || !patientDetails.lastName || !patientDetails.email || selectedMedicines.length === 0}
                className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <MdReceipt size={20} />
                {loading ? "Processing..." : "Pay Online"}
              </button>
            ) : (
              <button
                onClick={handleCashPayment}
                disabled={!patientDetails.firstName || !patientDetails.lastName || !patientDetails.email || selectedMedicines.length === 0}
                className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <MdReceipt size={20} />
                Complete Cash Payment
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Hidden Receipt for Printing */}
      {generatedBill && (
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
                    Name: {generatedBill.patientDetails.firstName} {generatedBill.patientDetails.lastName}
                  </p>
                  <p className="text-sm text-gray-600">
                    Email: {generatedBill.patientDetails.email}
                  </p>
                  <p className="text-sm text-gray-600">
                    Phone: {generatedBill.patientDetails.phone}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Bill Details</h3>
                  <p className="text-sm text-gray-600">
                    Bill ID: #{generatedBill.billId.slice(-8)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Date: {new Date(generatedBill.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    Payment ID: {generatedBill.paymentId}
                  </p>
                  <p className="text-sm text-gray-600">
                    Payment Method: {generatedBill.paymentMethod}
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
                    <th className="border border-gray-300 px-4 py-2 text-center">Quantity</th>
                    <th className="border border-gray-300 px-4 py-2 text-right">Price</th>
                    <th className="border border-gray-300 px-4 py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {generatedBill.medicines.map((med, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-4 py-2">{med.name}</td>
                      <td className="border border-gray-300 px-4 py-2 text-center">{med.quantity}</td>
                      <td className="border border-gray-300 px-4 py-2 text-right">₹{med.price}</td>
                      <td className="border border-gray-300 px-4 py-2 text-right">₹{med.price * med.quantity}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100">
                    <td colSpan="3" className="border border-gray-300 px-4 py-2 text-right font-semibold">
                      Medicines Total
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right font-semibold">
                      ₹{generatedBill.medicines.reduce((total, med) => total + (med.price * med.quantity), 0).toFixed(2)}
                    </td>
                  </tr>
                  {generatedBill.discount > 0 && (
                    <tr className="bg-red-50">
                      <td colSpan="3" className="border border-gray-300 px-4 py-2 text-right font-semibold">
                        Discount ({generatedBill.discount}%)
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right font-semibold text-red-600">
                        -₹{((generatedBill.medicines.reduce((total, med) => total + (med.price * med.quantity), 0) * generatedBill.discount) / 100).toFixed(2)}
                      </td>
                    </tr>
                  )}
                  {generatedBill.tax > 0 && (
                    <tr className="bg-yellow-50">
                      <td colSpan="3" className="border border-gray-300 px-4 py-2 text-right font-semibold">
                        Tax ({generatedBill.tax}%)
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-right font-semibold text-yellow-600">
                        +₹{(((generatedBill.medicines.reduce((total, med) => total + (med.price * med.quantity), 0) * (1 - generatedBill.discount / 100)) * generatedBill.tax) / 100).toFixed(2)}
                      </td>
                    </tr>
                  )}
                  <tr className="bg-blue-50">
                    <td colSpan="3" className="border border-gray-300 px-4 py-2 text-right font-bold text-blue-800">
                      Grand Total
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right font-bold text-blue-800">
                      ₹{generatedBill.total.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="text-center mb-6">
              <p className="text-sm text-gray-600">Payment Status: <span className="font-semibold text-green-600">Paid</span></p>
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

export default MedicineBilling;
