import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Medicine name is required"],
  },
  department: {
    type: String,
    required: [true, "Department is required"],
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price must be positive"],
  },
  description: {
    type: String,
    required: [true, "Description is required"],
  },
  stock: {
    type: Number,
    default: 100,
    min: [0, "Stock cannot be negative"],
  },
  expiryDate: {
    type: Date,
    required: [true, "Expiry date is required"],
  },
  manufacturer: {
    type: String,
  },
  batchNumber: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Medicine = mongoose.model("Medicine", medicineSchema);
export default Medicine;
