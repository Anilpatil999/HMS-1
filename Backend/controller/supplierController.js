import { catchAsyncErrors } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Supplier from "../model/supplierModel.js";

// Add new supplier
export const addSupplier = catchAsyncErrors(async (req, res, next) => {
  const { name, contact, address } = req.body;

  if (!name || !contact || !address) {
    return next(new ErrorHandler("Please provide name, contact, and address", 400));
  }

  const supplier = await Supplier.create({
    name,
    contact,
    address,
  });

  res.status(201).json({
    success: true,
    message: "Supplier added successfully",
    supplier,
  });
});

// Get all suppliers
export const getAllSuppliers = catchAsyncErrors(async (req, res, next) => {
  const suppliers = await Supplier.find().populate("medicinesSupplied.medicine");

  res.status(200).json({
    success: true,
    suppliers,
  });
});

// Update supplier
export const updateSupplier = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const { name, contact, address } = req.body;

  const supplier = await Supplier.findByIdAndUpdate(
    id,
    { name, contact, address },
    { new: true, runValidators: true }
  );

  if (!supplier) {
    return next(new ErrorHandler("Supplier not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Supplier updated successfully",
    supplier,
  });
});

// Delete supplier
export const deleteSupplier = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const supplier = await Supplier.findByIdAndDelete(id);

  if (!supplier) {
    return next(new ErrorHandler("Supplier not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Supplier deleted successfully",
  });
});

// Add medicine supply to supplier
export const addMedicineSupply = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const { medicine, quantity, price } = req.body;

  const supplier = await Supplier.findById(id);

  if (!supplier) {
    return next(new ErrorHandler("Supplier not found", 404));
  }

  supplier.medicinesSupplied.push({
    medicine,
    quantity,
    price,
  });

  await supplier.save();

  res.status(200).json({
    success: true,
    message: "Medicine supply added successfully",
    supplier,
  });
});
