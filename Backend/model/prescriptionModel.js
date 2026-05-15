import mongoose from "mongoose";

const prescriptionSchema = new mongoose.Schema({
  appointmentId: {
    type: mongoose.Schema.ObjectId,
    ref: "Appointment",
    required: [true, "Appointment ID is required"],
  },
  doctorId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Doctor ID is required"],
  },
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required"],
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
      dosage: {
        type: String,
        required: [true, "Dosage is required"],
      },
      price: Number,
    },
  ],
  totalCost: {
    type: Number,
    required: true,
    min: [0, "Total cost must be positive"],
  },
  status: {
    type: String,
    enum: ["Prescribed", "Paid", "Cancelled"],
    default: "Prescribed",
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Prescription = mongoose.model("Prescription", prescriptionSchema);
export default Prescription;
