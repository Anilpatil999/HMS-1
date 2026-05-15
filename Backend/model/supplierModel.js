import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Supplier name is required"],
  },
  contact: {
    phone: {
      type: String,
      required: [true, "Supplier phone is required"],
    },
    email: {
      type: String,
      required: [true, "Supplier email is required"],
    },
  },
  address: {
    type: String,
    required: [true, "Supplier address is required"],
  },
  medicinesSupplied: [{
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
    },
    quantity: Number,
    price: Number,
    date: {
      type: Date,
      default: Date.now,
    },
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Supplier = mongoose.model("Supplier", supplierSchema);
export default Supplier;
