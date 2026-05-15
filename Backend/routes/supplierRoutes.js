import express from "express";
import {
  addSupplier,
  getAllSuppliers,
  updateSupplier,
  deleteSupplier,
  addMedicineSupply,
} from "../controller/supplierController.js";
import { isPharmacistAuthenticated } from "../middleware/auth.js";

const router = express.Router();

router.post("/add", isPharmacistAuthenticated, addSupplier);
router.get("/all", isPharmacistAuthenticated, getAllSuppliers);
router.put("/update/:id", isPharmacistAuthenticated, updateSupplier);
router.delete("/delete/:id", isPharmacistAuthenticated, deleteSupplier);
router.post("/add-supply/:id", isPharmacistAuthenticated, addMedicineSupply);

export default router;
