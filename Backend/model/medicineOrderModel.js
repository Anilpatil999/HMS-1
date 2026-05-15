import mongoose from "mongoose";

const medicineOrderSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required"],
  },
  prescriptionId: {
    type: mongoose.Schema.ObjectId,
    ref: "Prescription",
  },
  medicines: [
    {
      medicineId: {
        type: mongoose.Schema.ObjectId,
        ref: "Medicine",
        required: true,
      },
      name: String,
      quantity: {
        type: Number,
        required: true,
        min: [1, "Quantity must be at least 1"],
      },
      price: Number,
      dosage: String,
    },
  ],
  totalAmount: {
    type: Number,
    required: true,
    min: [0, "Total amount must be positive"],
  },
  deliveryAddress: {
    type: String,
    required: [true, "Delivery address is required"],
  },
  status: {
    type: String,
    enum: ["Ordered", "Processing", "Shipped", "Delivered", "Cancelled"],
    default: "Ordered",
  },
  paymentStatus: {
    type: String,
    enum: ["Pending", "Paid", "Failed"],
    default: "Pending",
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  deliveryDate: {
    type: Date,
  },
  trackingNumber: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const MedicineOrder = mongoose.model("MedicineOrder", medicineOrderSchema);
export default MedicineOrder;
