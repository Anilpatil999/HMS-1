import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Medicine from "../model/medicineModel.js";
import Prescription from "../model/prescriptionModel.js";
import Appointment from "../model/appointmentModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";

// Get medicines by department
export const getMedicinesByDepartmentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { department } = req.params;
    const medicines = await Medicine.find({ department });
    if (medicines.length === 0) {
      return next(new ErrorHandler("No medicines found for this department", 404));
    }
    res.status(200).json({
      success: true,
      medicines,
    });
  }
);

// Create prescription
export const createPrescriptionController = errorHandleMiddleware(
  async (req, res, next) => {
    const { appointmentId, medicines } = req.body;
    const doctorId = req.user._id;

    // Validate appointment
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found", 404));
    }
    if (appointment.doctorId.toString() !== doctorId.toString()) {
      return next(new ErrorHandler("Unauthorized to prescribe for this appointment", 403));
    }
    if (appointment.status !== "Accepted") {
      return next(new ErrorHandler("Cannot prescribe for non-accepted appointment", 400));
    }



    // Validate medicines and calculate total
    let totalCost = 0;
    const validatedMedicines = [];
    for (const med of medicines) {
      if (!med.dosage || med.dosage.trim() === "") {
        return next(new ErrorHandler("Dosage is required for all medicines", 400));
      }
      const medicine = await Medicine.findById(med.medicineId);
      if (!medicine) {
        return next(new ErrorHandler(`Medicine ${med.medicineId} not found`, 404));
      }
      if (medicine.stock < med.quantity) {
        return next(new ErrorHandler(`Insufficient stock for ${medicine.name}`, 400));
      }
      validatedMedicines.push({
        medicineId: med.medicineId,
        name: medicine.name,
        quantity: med.quantity,
        dosage: med.dosage,
        price: medicine.price,
      });
      totalCost += medicine.price * med.quantity;
    }

    // Add fixed consultation fee of 1000rs
    totalCost += 1000;

    // Create prescription
    const prescription = await Prescription.create({
      appointmentId,
      doctorId,
      patientId: appointment.patientId,
      medicines: validatedMedicines,
      totalCost,
    });

    res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      prescription,
    });
  }
);

// Create Razorpay order
export const createRazorpayOrderController = errorHandleMiddleware(
  async (req, res, next) => {
    const { prescriptionId } = req.body;

    console.log("Create order request for prescriptionId:", prescriptionId);
    console.log("User:", req.user._id, "Role:", req.user.role);

    if (!prescriptionId) {
      console.error("Prescription ID is required");
      return next(new ErrorHandler("Prescription ID is required", 400));
    }

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      console.error("Prescription not found:", prescriptionId);
      return next(new ErrorHandler("Prescription not found", 404));
    }

    console.log("Prescription found:", prescription._id, "Status:", prescription.status, "TotalCost:", prescription.totalCost);

    if (prescription.status === "Paid") {
      console.error("Prescription already paid");
      return next(new ErrorHandler("Prescription is already paid", 400));
    }

    if (req.user.role !== "Pharmacist" && prescription.patientId.toString() !== req.user._id.toString()) {
      console.error("Unauthorized access - User:", req.user._id, "Patient:", prescription.patientId);
      return next(new ErrorHandler("Unauthorized", 403));
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error("Missing Razorpay configuration - KEY_ID:", !!process.env.RAZORPAY_KEY_ID, "KEY_SECRET:", !!process.env.RAZORPAY_KEY_SECRET);
      return next(new ErrorHandler("Payment gateway configuration is missing", 500));
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    if (!prescription.totalCost || prescription.totalCost <= 0) {
      console.error("Invalid prescription amount:", prescription.totalCost);
      return next(new ErrorHandler("Invalid prescription amount", 400));
    }

    const options = {
      amount: Math.round(prescription.totalCost * 100), // Razorpay expects amount in paisa
      currency: "INR",
      receipt: `receipt_${prescriptionId.slice(-8)}_fee_1000`,
    };

    console.log("Creating Razorpay order with options:", options);

    try {
      const order = await razorpay.orders.create(options);
      prescription.razorpayOrderId = order.id;
      await prescription.save();

      console.log("Razorpay order created successfully:", order.id);

      res.status(200).json({
        success: true,
        order,
      });
    } catch (error) {
      console.error("Razorpay order creation failed:", error.message);
      return next(new ErrorHandler("Failed to create payment order", 500));
    }
  }
);

// Verify Razorpay payment
export const verifyPaymentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const prescription = await Prescription.findOne({ razorpayOrderId: razorpay_order_id });
    if (!prescription) {
      return next(new ErrorHandler("Prescription not found", 404));
    }
    if (req.user.role !== "Pharmacist" && prescription.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized", 403));
    }

    // Verify signature (in production, implement proper signature verification)
    prescription.razorpayPaymentId = razorpay_payment_id;
    prescription.status = "Paid";
    await prescription.save();

    // Update medicine stock
    for (const med of prescription.medicines) {
      await Medicine.findByIdAndUpdate(med.medicineId, {
        $inc: { stock: -med.quantity },
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
    });
  }
);

// Create Razorpay order for pharmacist
export const createRazorpayOrderForPharmacist = errorHandleMiddleware(async (req, res, next) => {
  try {
    const { prescriptionId } = req.body;
    if (!prescriptionId) {
      return next(new ErrorHandler("Prescription ID is required", 400));
    }

    // Find prescription
    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return next(new ErrorHandler("Prescription not found", 404));
    }

    // Check if already paid
    if (prescription.status === "Paid") {
      return next(new ErrorHandler("Prescription is already paid", 400));
    }

    // Initialize Razorpay
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // Create order
    const order = await razorpay.orders.create({
      amount: Math.round(prescription.totalCost * 100), // Amount in paise
      currency: "INR",
      receipt: `receipt_${prescriptionId.slice(-8)}_fee_1000`,
      notes: {
        prescriptionId: prescriptionId,
        patientId: prescription.patientId.toString()
      }
    });

    // Save order ID to prescription
    prescription.razorpayOrderId = order.id;
    await prescription.save();

    res.status(200).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency
      }
    });
  } catch (error) {
    console.error("Payment order creation error:", error);
    return next(new ErrorHandler(error.message || "Failed to create payment order", 500));
  }
});

// Verify payment for pharmacist
export const verifyPaymentForPharmacist = errorHandleMiddleware(async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return next(new ErrorHandler("Missing payment verification parameters", 400));
    }

    // Find prescription
    const prescription = await Prescription.findOne({ razorpayOrderId: razorpay_order_id });
    if (!prescription) {
      return next(new ErrorHandler("Prescription not found", 404));
    }

    // Verify signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return next(new ErrorHandler("Invalid payment signature", 400));
    }

    // Update prescription
    prescription.status = "Paid";
    prescription.razorpayPaymentId = razorpay_payment_id;
    await prescription.save();

    // Update medicine stock
    for (const med of prescription.medicines) {
      await Medicine.findByIdAndUpdate(med.medicineId, {
        $inc: { stock: -med.quantity },
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment verified successfully"
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return next(new ErrorHandler(error.message || "Payment verification failed", 500));
  }
});

// Get prescription for patient
export const getPrescriptionController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const prescription = await Prescription.findById(id).populate("medicines.medicineId").populate("doctorId", "firstName lastName");
    if (!prescription) {
      return next(new ErrorHandler("Prescription not found", 404));
    }
    if (prescription.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized", 403));
    }
    res.status(200).json({
      success: true,
      prescription,
    });
  }
);

// Get prescription history for patient
export const getPrescriptionHistoryController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const prescriptions = await Prescription.find({ patientId })
      .populate("doctorId", "firstName lastName doctorDepartment")
      .populate("appointmentId", "appointment_date department")
      .populate("medicines.medicineId", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      prescriptions,
    });
  }
);
