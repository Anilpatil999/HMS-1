import mongoose from "mongoose";

const billSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required"],
  },
  appointmentId: {
    type: mongoose.Schema.ObjectId,
    ref: "Appointment",
  },
  prescriptionId: {
    type: mongoose.Schema.ObjectId,
    ref: "Prescription",
  },
  billType: {
    type: String,
    required: [true, "Bill type is required"],
    enum: ["Consultation", "Prescription", "Lab Test", "Procedure", "Medicine", "Other"],
  },
  description: {
    type: String,
    required: [true, "Description is required"],
  },
  amount: {
    type: Number,
    required: [true, "Amount is required"],
    min: [0, "Amount must be positive"],
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, "Discount cannot be negative"],
  },
  tax: {
    type: Number,
    default: 0,
    min: [0, "Tax cannot be negative"],
  },
  totalAmount: {
    type: Number,
    required: [true, "Total amount is required"],
    min: [0, "Total amount must be positive"],
  },
  status: {
    type: String,
    enum: ["Pending", "Paid", "Overdue", "Cancelled"],
    default: "Pending",
  },
  paymentMethod: {
    type: String,
    enum: ["Cash", "Card", "Razorpay", "Insurance"],
  },
  paymentDate: {
    type: Date,
  },
  dueDate: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  medicines: [{
    medicineId: {
      type: mongoose.Schema.ObjectId,
      ref: "Medicine",
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
    },
    price: {
      type: Number,
      required: true,
      min: [0, "Price must be positive"],
    },
    subtotal: {
      type: Number,
      required: true,
      min: [0, "Subtotal must be positive"],
    },
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Bill = mongoose.model("Bill", billSchema);
export default Bill;
