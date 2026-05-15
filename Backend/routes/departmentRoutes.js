import express from "express";
import {
  addDepartment,
  getAllDepartments,
  updateDepartment,
  deleteDepartment,
} from "../controller/departmentController.js";
import { isAdminAuthenticated } from "../middleware/auth.js";

const router = express.Router();

router.post("/add", isAdminAuthenticated, addDepartment);
router.get("/all", isAdminAuthenticated, getAllDepartments);
router.put("/update/:id", isAdminAuthenticated, updateDepartment);
router.delete("/delete/:id", isAdminAuthenticated, deleteDepartment);

export default router;
