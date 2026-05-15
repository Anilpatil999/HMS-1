import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";
import userRoutes from "./routes/userRoutes.js";
import { errorMiddleware } from "./middleware/errorMiddleware.js";
import cloudinary from "cloudinary";
import messageRoutes from "./routes/messageRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import medicineRoutes from "./routes/medicineRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";

import billRoutes from "./routes/billRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import medicineOrderRoutes from "./routes/medicineOrderRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import User from "./model/userModel.js";
import bcrypt from "bcrypt";

const app = express();
const router = express.Router();

// cloudinary setup
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
// all port from dotenv
const port = process.env.PORT;
const url = process.env.MONGO_URL;

// all middleware is here
app.use(
  cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  fileUpload({
    tempFileDir: "/tmp/",
    useTempFiles: true,
  })
);
// database connection here
mongoose
  .connect(url)
  .then(async () => {
    console.log("Database Connection Successfully");
    // Create default admin if none exists
    const existingAdmin = await User.findOne({ role: "Admin" });
    if (!existingAdmin) {
      const defaultAdmin = new User({
        firstName: "admin",
        lastName: "admin",
        email: "admin@gmail.com",
        phone: "12345678901", // dummy phone
        nic: "1234567890", // dummy nic
        dob: new Date("1990-01-01"), // dummy dob
        gender: "Male", // dummy gender
        password: "admin@123",
        role: "Admin",
      });
      await defaultAdmin.save();
      console.log("Default admin created successfully");
    } else {
      console.log("Default admin already exists");
    }
  })
  .catch((err) => {
    console.log("Database Connection Error:", err);
  });

// all routes here
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/message", messageRoutes);
app.use("/api/v1/appointments", appointmentRoutes);
app.use("/api/v1/prescriptions", prescriptionRoutes);
app.use("/api/v1/medicines", medicineRoutes);
app.use("/api/v1/patient", patientRoutes);
app.use("/api/v1/bills", billRoutes);
app.use("/api/v1/feedback", feedbackRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/medicine-orders", medicineOrderRoutes);
app.use("/api/v1/departments", departmentRoutes);
app.use("/api/v1/suppliers", supplierRoutes);
// app listen here
app.listen(3030, () => {
  console.log(`Server listen on PORT ${port} `);
});

// last export in error MIddleware
app.use(errorMiddleware);
export default app;
