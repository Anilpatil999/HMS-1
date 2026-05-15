import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import MedicineOrder from "../model/medicineOrderModel.js";
import Prescription from "../model/prescriptionModel.js";
import Medicine from "../model/medicineModel.js";
import Notification from "../model/notificationModel.js";
import Razorpay from "razorpay";

// Create medicine order
export const createMedicineOrderController = errorHandleMiddleware(
  async (req, res, next) => {
    const { prescriptionId, deliveryAddress } = req.body;
    const patientId = req.user._id;

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return next(new ErrorHandler("Prescription not found", 404));
    }

    if (prescription.patientId.toString() !== patientId.toString()) {
      return next(new ErrorHandler("Unauthorized", 403));
    }



    // Check stock availability
    for (const med of prescription.medicines) {
      const medicine = await Medicine.findById(med.medicineId);
      if (!medicine || medicine.stock < med.quantity) {
        return next(new ErrorHandler(`Insufficient stock for ${med.name}`, 400));
      }
    }

    const medicineOrder = await MedicineOrder.create({
      patientId,
      prescriptionId,
      medicines: prescription.medicines,
      totalAmount: prescription.totalCost,
      deliveryAddress,
    });

    // Create notification
    await Notification.create({
      patientId,
      title: "Medicine Order Placed",
      message: `Your medicine order has been placed successfully. Order ID: ${medicineOrder._id}`,
      type: "General",
      relatedId: medicineOrder._id,
      priority: "Medium",
    });

    res.status(201).json({
      success: true,
      message: "Medicine order created successfully",
      medicineOrder,
    });
  }
);

// Get patient medicine orders
export const getPatientMedicineOrdersController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const orders = await MedicineOrder.find({ patientId })
      .populate("prescriptionId", "createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  }
);

// Pay for medicine order
export const payMedicineOrderController = errorHandleMiddleware(
  async (req, res, next) => {
    const { orderId } = req.body;
    const order = await MedicineOrder.findById(orderId);

    if (!order) {
      return next(new ErrorHandler("Order not found", 404));
    }

    if (order.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized", 403));
    }

    if (order.paymentStatus === "Paid") {
      return next(new ErrorHandler("Order already paid", 400));
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return next(new ErrorHandler("Razorpay configuration is missing", 500));
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: order.totalAmount * 100,
      currency: "INR",
      receipt: `order_${orderId}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(200).json({
      success: true,
      order: razorpayOrder,
    });
  }
);

// Verify medicine order payment
export const verifyMedicineOrderPaymentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const order = await MedicineOrder.findOne({ razorpayOrderId: razorpay_order_id });

    if (!order) {
      return next(new ErrorHandler("Order not found", 404));
    }

    if (order.patientId.toString() !== req.user._id.toString()) {
      return next(new ErrorHandler("Unauthorized", 403));
    }

    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentStatus = "Paid";
    order.status = "Processing";
    await order.save();

    // Update medicine stock
    for (const med of order.medicines) {
      await Medicine.findByIdAndUpdate(med.medicineId, {
        $inc: { stock: -med.quantity },
      });
    }

    // Create notification
    await Notification.create({
      patientId: order.patientId,
      title: "Payment Successful",
      message: `Payment for medicine order has been received. Your order is now being processed.`,
      type: "Payment",
      relatedId: order._id,
      priority: "Medium",
    });

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
    });
  }
);

// Update order status (admin)
export const updateMedicineOrderStatusController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const { status, trackingNumber, deliveryDate } = req.body;

    const updateData = { status };
    if (trackingNumber) updateData.trackingNumber = trackingNumber;
    if (deliveryDate) updateData.deliveryDate = deliveryDate;

    const order = await MedicineOrder.findByIdAndUpdate(id, updateData, { new: true });

    if (!order) {
      return next(new ErrorHandler("Order not found", 404));
    }

    // Create notification for status update
    await Notification.create({
      patientId: order.patientId,
      title: "Order Status Updated",
      message: `Your medicine order status has been updated to ${status}.`,
      type: "General",
      relatedId: order._id,
      priority: "Medium",
    });

    res.status(200).json({
      success: true,
      message: "Order status updated",
      order,
    });
  }
);
