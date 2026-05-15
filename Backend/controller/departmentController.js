import { catchAsyncErrors } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Department from "../model/departmentModel.js";

// Add new department
export const addDepartment = catchAsyncErrors(async (req, res, next) => {
  const { name, description, headDoctor } = req.body;

  if (!name || !description) {
    return next(new ErrorHandler("Please provide name and description", 400));
  }

  const department = await Department.create({
    name,
    description,
    headDoctor,
  });

  res.status(201).json({
    success: true,
    message: "Department added successfully",
    department,
  });
});

// Get all departments
export const getAllDepartments = catchAsyncErrors(async (req, res, next) => {
  const departments = await Department.find().populate("headDoctor", "firstName lastName");

  res.status(200).json({
    success: true,
    departments,
  });
});

// Update department
export const updateDepartment = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, headDoctor } = req.body;

  const department = await Department.findByIdAndUpdate(
    id,
    { name, description, headDoctor },
    { new: true, runValidators: true }
  );

  if (!department) {
    return next(new ErrorHandler("Department not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Department updated successfully",
    department,
  });
});

// Delete department
export const deleteDepartment = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const department = await Department.findByIdAndDelete(id);

  if (!department) {
    return next(new ErrorHandler("Department not found", 404));
  }

  res.status(200).json({
    success: true,
    message: "Department deleted successfully",
  });
});
