import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Bill from "../model/billModel.js";
import Appointment from "../model/appointmentModel.js";
import Prescription from "../model/prescriptionModel.js";
import Notification from "../model/notificationModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";

// Generate bill
export const generateBillController = errorHandleMiddleware(
  async (req, res, next) => {
    const { appointmentId, billType, description, amount, discount = 0, tax = 0 } = req.body;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return next(new ErrorHandler("Appointment not found", 404));
    }

    const totalAmount = amount - discount + tax;

    const bill = await Bill.create({
      patientId: appointment.patientId,
      appointmentId,
      billType,
      description,
      amount,
      discount,
      tax,
      totalAmount,
    });

    // Create notification for patient
    await Notification.create({
      patientId: appointment.patientId,
      title: "New Bill Generated",
      message: `A new bill for ${description} has been generated. Amount: ₹${totalAmount}`,
      type: "Bill",
      relatedId: bill._id,
      priority: "High",
    });

    res.status(201).json({
      success: true,
      message: "Bill generated successfully",
      bill,
    });
  }
);

// Get patient bills
export const getPatientBillsController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const bills = await Bill.find({ patientId })
      .populate("appointmentId", "appointment_date department")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bills,
    });
  }
);

// Pay bill
export const payBillController = errorHandleMiddleware(
  async (req, res, next) => {
    const { billId } = req.body;
    const bill = await Bill.findById(billId);

    if (!bill) {
      return next(new ErrorHandler("Bill not found", 404));
    }

    if (bill.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized", 403));
    }

    if (bill.status === "Paid") {
      return next(new ErrorHandler("Bill already paid", 400));
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return next(new ErrorHandler("Razorpay configuration is missing", 500));
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: bill.totalAmount * 100,
      currency: "INR",
      receipt: `bill_${billId}`,
    };

    const order = await razorpay.orders.create(options);
    bill.razorpayOrderId = order.id;
    await bill.save();

    res.status(200).json({
      success: true,
      order,
    });
  }
);

// Verify bill payment
export const verifyBillPaymentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return next(new ErrorHandler("Missing payment verification parameters", 400));
    }

    const bill = await Bill.findOne({ razorpayOrderId: razorpay_order_id });

    if (!bill) {
      return next(new ErrorHandler("Bill not found", 404));
    }

    if (bill.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized", 403));
    }

    // Determine payment method based on payment_id
    const isCashPayment = razorpay_payment_id.startsWith("cash_");
    const paymentMethod = isCashPayment ? "Cash" : "Razorpay";

    if (!isCashPayment) {
      // Verify Razorpay signature for online payments
      const generatedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest("hex");

      if (generatedSignature !== razorpay_signature) {
        return next(new ErrorHandler("Invalid payment signature", 400));
      }
    }

    bill.razorpayPaymentId = razorpay_payment_id;
    bill.status = "Paid";
    bill.paymentDate = new Date();
    bill.paymentMethod = paymentMethod;
    await bill.save();

    // Create notification
    await Notification.create({
      patientId: bill.patientId,
      title: "Payment Successful",
      message: `Payment of ₹${bill.totalAmount} for ${bill.description} has been received via ${paymentMethod}.`,
      type: "Payment",
      relatedId: bill._id,
      priority: "Medium",
    });

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      bill,
    });
  }
);

// Generate medicine bill for Pharmacist
export const generateMedicineBillController = errorHandleMiddleware(
  async (req, res, next) => {
    const { patientDetails, medicines, discount = 0, tax = 0 } = req.body;

    if (!patientDetails || !medicines || medicines.length === 0) {
      return next(new ErrorHandler("Patient details and medicines are required", 400));
    }

    // Import User model
    const User = (await import("../model/userModel.js")).default;

    // Check if patient exists, if not create one
    let patient = await User.findOne({ email: patientDetails.email });
    if (!patient) {
      patient = await User.create({
        firstName: patientDetails.firstName,
        lastName: patientDetails.lastName,
        email: patientDetails.email,
        phone: patientDetails.phone,
        nic: patientDetails.nic,
        dob: patientDetails.dob,
        gender: patientDetails.gender,
        role: "Patient",
        password: "defaultpassword", // You might want to handle this differently
      });
    }

    let totalAmount = 0;
    const medicineDetails = [];

    for (const med of medicines) {
      const { medicineId, quantity, price } = med;
      const subtotal = quantity * price;
      totalAmount += subtotal;
      medicineDetails.push({
        medicineId,
        quantity,
        price,
        subtotal,
      });
    }

    totalAmount = totalAmount - discount + tax;

    const bill = await Bill.create({
      patientId: patient._id,
      billType: "Medicine",
      description: "Medicine Purchase",
      amount: totalAmount - tax + discount,
      discount,
      tax,
      totalAmount,
      medicines: medicineDetails,
      razorpayOrderId: null, // Will be set below
    });

    // Create Razorpay order
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return next(new ErrorHandler("Razorpay configuration is missing", 500));
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: Math.round(totalAmount * 100), // Amount in paise
      currency: "INR",
      receipt: `bill_${bill._id}`,
    };

    const order = await razorpay.orders.create(options);
    bill.razorpayOrderId = order.id;
    await bill.save();

    // Create notification for patient
    await Notification.create({
      patientId: patient._id,
      title: "Medicine Bill Generated",
      message: `A new medicine bill has been generated. Amount: ₹${totalAmount}`,
      type: "Bill",
      relatedId: bill._id,
      priority: "High",
    });

    res.status(201).json({
      success: true,
      message: "Medicine bill generated successfully",
      bill,
      order,
    });
  }
);

// Get all bills (for Admin/Pharmacist)
export const getAllBillsController = errorHandleMiddleware(
  async (req, res, next) => {
    const bills = await Bill.find({})
      .populate("patientId", "firstName lastName email")
      .populate("appointmentId", "appointment_date department")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bills,
    });
  }
);

// Verify medicine payment (pharmacist)
export const verifyMedicinePaymentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, billId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !billId) {
      return next(new ErrorHandler("Missing payment verification parameters", 400));
    }

    const bill = await Bill.findById(billId);

    if (!bill) {
      return next(new ErrorHandler("Bill not found", 404));
    }

    if (bill.billType !== "Medicine") {
      return next(new ErrorHandler("This endpoint is only for medicine bills", 400));
    }

    if (bill.status === "Paid") {
      return next(new ErrorHandler("Bill already paid", 400));
    }

    // Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return next(new ErrorHandler("Invalid payment signature", 400));
    }

    bill.razorpayPaymentId = razorpay_payment_id;
    bill.status = "Paid";
    bill.paymentDate = new Date();
    bill.paymentMethod = "Razorpay";
    await bill.save();

    // Create notification for patient
    await Notification.create({
      patientId: bill.patientId,
      title: "Medicine Payment Successful",
      message: `Payment of ₹${bill.totalAmount} for medicine purchase has been received via Razorpay.`,
      type: "Payment",
      relatedId: bill._id,
      priority: "Medium",
    });

    res.status(200).json({
      success: true,
      message: "Medicine payment verified successfully",
      bill,
    });
  }
);

// Update bill status (pharmacist)
export const updateBillStatusController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return next(new ErrorHandler("Status is required", 400));
    }

    const bill = await Bill.findById(id);

    if (!bill) {
      return next(new ErrorHandler("Bill not found", 404));
    }

    if (bill.billType !== "Medicine") {
      return next(new ErrorHandler("This endpoint is only for medicine bills", 400));
    }

    bill.status = status;
    if (status === "Paid") {
      bill.paymentDate = new Date();
      bill.paymentMethod = "Cash";
    }
    await bill.save();

    // Create notification for patient
    await Notification.create({
      patientId: bill.patientId,
      title: "Bill Status Updated",
      message: `Your medicine bill status has been updated to ${status}.`,
      type: "Bill",
      relatedId: bill._id,
      priority: "Medium",
    });

    res.status(200).json({
      success: true,
      message: "Bill status updated successfully",
      bill,
    });
  }
);
