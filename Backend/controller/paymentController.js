import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Prescription from "../model/prescriptionModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";

// Initialize Razorpay
const initializeRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay configuration is missing");
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// Create Razorpay order
export const createOrder = errorHandleMiddleware(async (req, res, next) => {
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

    // Verify ownership
    if (prescription.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized access to prescription", 403));
    }

    // Check if already paid
    if (prescription.status === "Paid") {
      return next(new ErrorHandler("Prescription is already paid", 400));
    }

    // Initialize Razorpay
    const razorpay = initializeRazorpay();

    // Create order
    const order = await razorpay.orders.create({
      amount: Math.round(prescription.totalCost * 100), // Amount in paise
      currency: "INR",
      receipt: prescriptionId,
      notes: {
        prescriptionId: prescriptionId,
        patientId: req.user._id.toString()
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

// Verify payment
export const verifyPayment = errorHandleMiddleware(async (req, res, next) => {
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

    // Verify ownership
    if (prescription.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized access to prescription", 403));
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

    res.status(200).json({
      success: true,
      message: "Payment verified successfully"
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return next(new ErrorHandler(error.message || "Payment verification failed", 500));
  }
});