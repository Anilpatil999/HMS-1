import mongoose from "mongoose";
import dotenv from "dotenv";
import Department from "./model/departmentModel.js";

dotenv.config();

const url = process.env.MONGO_URL;

const departments = [
  { name: "Cardiology", description: "Specializes in heart and cardiovascular diseases diagnosis and treatment." },
  { name: "Pediatrics", description: "Medical care of infants, children, and adolescents." },
  { name: "Orthopedics", description: "Treatment of musculoskeletal system including bones, joints, ligaments." },
  { name: "Neurology", description: "Disorders of the nervous system including brain, spinal cord, nerves." },
  { name: "Oncology", description: "Cancer diagnosis and treatment." },
  { name: "Radiology", description: "Medical imaging interpretation such as X-ray, CT, MRI." },
  { name: "physiotherapy", description: "Rehabilitation to restore movement and function." },
  { name: "Dermatology", description: "Skin, hair, nail diseases treatment." },
  { name: "ENT", description: "Ear, nose, throat conditions." },
  { name: "General Medicine", description: "Primary care for common health issues." },
  { name: "ICU", description: "Intensive care for critically ill patients." }
];

const addDepartments = async () => {
  try {
    await mongoose.connect(url);
    console.log("Connected to MongoDB");

    for (const dept of departments) {
      const existing = await Department.findOne({ name: dept.name });
      if (!existing) {
        const newDept = new Department(dept);
        await newDept.save();
        console.log(`Added department: ${dept.name}`);
      } else {
        console.log(`Department ${dept.name} already exists`);
      }
    }

    console.log("All departments processed successfully");
  } catch (error) {
    console.error("Error adding departments:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

addDepartments();
