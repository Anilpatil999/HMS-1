import mongoose from "mongoose";
import dotenv from "dotenv";
import Medicine from "./model/medicineModel.js";

dotenv.config();

const url = process.env.MONGO_URL;

const medicines = [
  { name: "Aspirin Cardio", department: "Cardiology", price: 15.99, description: "Used to prevent heart attacks and strokes.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR001" },
  { name: "Atorvastatin", department: "Cardiology", price: 22.5, description: "Lowers cholesterol and reduces heart risk.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR002" },
  { name: "Clopidogrel", department: "Cardiology", price: 18.99, description: "Prevents blood clots.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR003" },
  { name: "Metoprolol", department: "Cardiology", price: 19.75, description: "Used for high blood pressure.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR004" },
  { name: "Losartan", department: "Cardiology", price: 14.99, description: "Treats hypertension and kidney issues.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR005" },
  { name: "Amiodarone", department: "Cardiology", price: 25.5, description: "Corrects irregular heartbeats.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR006" },
  { name: "Furosemide", department: "Cardiology", price: 10.75, description: "Removes excess fluid and lowers BP.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR007" },
  { name: "Nitroglycerin", department: "Cardiology", price: 12.49, description: "Relieves chest pain.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR008" },
  { name: "Bisoprolol", department: "Cardiology", price: 17.99, description: "Manages heart failure.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR009" },
  { name: "Digoxin", department: "Cardiology", price: 16.25, description: "Improves heart rhythm.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "CAR010" },
  // ------------------ PEDIATRICS ------------------
  { name: "Paracetamol Syrup", department: "Pediatrics", price: 5.99, description: "Fever and pain relief for children.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED001" },
  { name: "Amoxicillin Suspension", department: "Pediatrics", price: 8.99, description: "Antibiotic for children.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED002" },
  { name: "Ibuprofen Syrup", department: "Pediatrics", price: 6.5, description: "Reduces pain and fever.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED003" },
  { name: "Cetirizine Drops", department: "Pediatrics", price: 4.5, description: "Relieves allergy symptoms.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED004" },
  { name: "ORS Solution", department: "Pediatrics", price: 2.99, description: "Prevents dehydration.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED005" },
  { name: "Zinc Sulphate Syrup", department: "Pediatrics", price: 3.5, description: "Boosts immunity.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED006" },
  { name: "Montelukast Chewable", department: "Pediatrics", price: 9.99, description: "Prevents asthma.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED007" },
  { name: "Azithromycin Suspension", department: "Pediatrics", price: 10.5, description: "Treats bacterial infections.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED008" },
  { name: "Vitamin D Drops", department: "Pediatrics", price: 7.99, description: "Improves bone strength.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED009" },
  { name: "Salbutamol Syrup", department: "Pediatrics", price: 8.49, description: "Eases breathing issues.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PED010" },
  // ------------------ ORTHOPEDICS ------------------
  { name: "Diclofenac", department: "Orthopedics", price: 12.99, description: "Pain and inflammation relief.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT001" },
  { name: "Calcium Carbonate", department: "Orthopedics", price: 9.5, description: "Supports bone health.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT002" },
  { name: "Naproxen", department: "Orthopedics", price: 11.99, description: "Treats arthritis pain.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT003" },
  { name: "Glucosamine Sulphate", department: "Orthopedics", price: 14.99, description: "Improves joint flexibility.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT004" },
  { name: "Ibuprofen 400mg", department: "Orthopedics", price: 10.99, description: "Pain relief for joints.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT005" },
  { name: "Methylprednisolone", department: "Orthopedics", price: 18.75, description: "Reduces inflammation.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT006" },
  { name: "Vitamin D3 Tablets", department: "Orthopedics", price: 8.99, description: "Improves calcium absorption.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT007" },
  { name: "Piroxicam", department: "Orthopedics", price: 11.49, description: "NSAID for muscle pain.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT008" },
  { name: "Baclofen", department: "Orthopedics", price: 13.99, description: "Relieves spasms.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT009" },
  { name: "Etodolac", department: "Orthopedics", price: 12.25, description: "Treats arthritis stiffness.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ORT010" },
  // ------------------ NEUROLOGY ------------------
  { name: "Gabapentin", department: "Neurology", price: 20.99, description: "Treats seizures and nerve pain.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU001" },
  { name: "Levetiracetam", department: "Neurology", price: 24.5, description: "Used for epilepsy.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU002" },
  { name: "Carbamazepine", department: "Neurology", price: 18.99, description: "Controls seizures.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU003" },
  { name: "Topiramate", department: "Neurology", price: 21.5, description: "Prevents migraine.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU004" },
  { name: "Valproate", department: "Neurology", price: 23.99, description: "Mood stabilizer and anticonvulsant.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU005" },
  { name: "Clonazepam", department: "Neurology", price: 15.75, description: "Used for anxiety and seizures.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU006" },
  { name: "Amitriptyline", department: "Neurology", price: 16.5, description: "Treats neuropathic pain.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU007" },
  { name: "Donepezil", department: "Neurology", price: 25.25, description: "Improves memory in Alzheimer’s.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU008" },
  { name: "Pregabalin", department: "Neurology", price: 22.75, description: "Relieves nerve pain.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU009" },
  { name: "Phenytoin", department: "Neurology", price: 19.25, description: "Controls seizures.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "NEU010" },
  // ------------------ ONCOLOGY ------------------
  { name: "Cisplatin", department: "Oncology", price: 80.99, description: "Chemotherapy for various cancers.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC001" },
  { name: "Methotrexate", department: "Oncology", price: 65.5, description: "Used in cancer and autoimmune diseases.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC002" },
  { name: "Tamoxifen", department: "Oncology", price: 45.99, description: "Treats breast cancer.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC003" },
  { name: "Paclitaxel", department: "Oncology", price: 95.25, description: "Used for ovarian and breast cancers.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC004" },
  { name: "Fluorouracil", department: "Oncology", price: 70.5, description: "Chemotherapy agent.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC005" },
  { name: "Doxorubicin", department: "Oncology", price: 120.99, description: "Kills cancer cells by blocking DNA replication.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC006" },
  { name: "Cyclophosphamide", department: "Oncology", price: 85.75, description: "Used in combination chemotherapy.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC007" },
  { name: "Imatinib", department: "Oncology", price: 110.5, description: "Treats leukemia.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC008" },
  { name: "Letrozole", department: "Oncology", price: 55.99, description: "Hormonal therapy for breast cancer.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC009" },
  { name: "Vincristine", department: "Oncology", price: 90.25, description: "Used for leukemia and lymphoma.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ONC010" },
  // ------------------ RADIOLOGY ------------------
  { name: "Barium Sulfate", department: "Radiology", price: 35.99, description: "Contrast agent for imaging.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD001" },
  { name: "Iodixanol", department: "Radiology", price: 55.5, description: "Radiographic contrast medium.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD002" },
  { name: "Iohexol", department: "Radiology", price: 60.25, description: "Used in X-ray imaging.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD003" },
  { name: "Gadobutrol", department: "Radiology", price: 85.75, description: "MRI contrast agent.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD004" },
  { name: "Gadoterate Meglumine", department: "Radiology", price: 79.5, description: "Used in MRI scans.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD005" },
  { name: "Diatrizoate", department: "Radiology", price: 42.99, description: "Contrast for CT imaging.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD006" },
  { name: "Urografin", department: "Radiology", price: 50.5, description: "Used in urography.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD007" },
  { name: "Omnipaque", department: "Radiology", price: 62.25, description: "Non-ionic contrast for imaging.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD008" },
  { name: "Visipaque", department: "Radiology", price: 70.99, description: "Safe imaging contrast agent.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD009" },
  { name: "Gastrografin", department: "Radiology", price: 45.75, description: "Contrast for GI imaging.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "RAD010" },
  // ------------------ Physiotherapy ------------------
  { name: "Pain Relief Gel", department: "physiotherapy", price: 9.99, description: "Used for muscle pain relief.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY001" },
  { name: "Menthol Spray", department: "physiotherapy", price: 8.75, description: "Cooling pain relief spray.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY002" },
  { name: "Hot Pack", department: "physiotherapy", price: 12.25, description: "Used in heat therapy.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY003" },
  { name: "Cold Pack", department: "physiotherapy", price: 10.25, description: "Reduces swelling and inflammation.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY004" },
  { name: "Muscle Relaxant Cream", department: "physiotherapy", price: 11.99, description: "Soothes sore muscles.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY005" },
  { name: "Thermal Cream", department: "physiotherapy", price: 9.5, description: "Improves blood flow to muscles.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY006" },
  { name: "Elastic Bandage", department: "physiotherapy", price: 5.75, description: "Used for muscle strain support.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY007" },
  { name: "Orthopedic Tape", department: "physiotherapy", price: 7.25, description: "Stabilizes joints.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "PHY008" },
department: "Physiotherapy", price: 8.25, description: "Used for physiotherapy massage.",
department: "Physiotherapy", price: 6.99, description: "Relieves muscle and joint pain.",
  // ------------------ DERMATOLOGY ------------------
  { name: "Hydrocortisone Cream", department: "Dermatology", price: 14.99, description: "Treats skin inflammation.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER001" },
  { name: "Clotrimazole", department: "Dermatology", price: 9.5, description: "Antifungal cream.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER002" },
  { name: "Salicylic Acid", department: "Dermatology", price: 12.75, description: "Used for acne treatment.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER003" },
  { name: "Benzoyl Peroxide", department: "Dermatology", price: 11.25, description: "Treats acne and pimples.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER004" },
  { name: "Calamine Lotion", department: "Dermatology", price: 8.99, description: "Soothes itching and irritation.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER005" },
  { name: "Tretinoin", department: "Dermatology", price: 15.5, description: "Reduces fine lines and acne.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER006" },
  { name: "Ketoconazole Shampoo", department: "Dermatology", price: 13.75, description: "Treats dandruff and fungal infection.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER007" },
  { name: "Mupirocin", department: "Dermatology", price: 10.25, description: "Antibacterial ointment.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER008" },
  { name: "Aloe Vera Gel", department: "Dermatology", price: 7.99, description: "Moisturizes and heals skin.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER009" },
  { name: "Sunscreen SPF 50", department: "Dermatology", price: 18.25, description: "Protects against sun damage.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "DER010" },
  // ------------------ ENT ------------------
  { name: "Cetirizine", department: "ENT", price: 6.5, description: "Treats allergies and cold symptoms.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT001" },
  { name: "Fluticasone Nasal Spray", department: "ENT", price: 12.75, description: "Reduces nasal inflammation.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT002" },
  { name: "Ofloxacin Ear Drops", department: "ENT", price: 9.25, description: "Treats ear infections.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT003" },
  { name: "Saline Nasal Spray", department: "ENT", price: 4.99, description: "Moisturizes nasal passages.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT004" },
  { name: "Montelukast", department: "ENT", price: 10.99, description: "Prevents asthma and allergy symptoms.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT005" },
  { name: "Ciprofloxacin Ear Drops", department: "ENT", price: 8.99, description: "Treats bacterial ear infections.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT006" },
  { name: "Betamethasone Cream", department: "ENT", price: 11.25, description: "Reduces inflammation in ears and nose.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT007" },
  { name: "Levocetirizine", department: "ENT", price: 7.25, description: "Relieves allergy symptoms.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT008" },
  { name: "Naphazoline Drops", department: "ENT", price: 5.99, description: "Relieves nasal congestion.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT009" },
  { name: "Olopatadine Eye Drops", department: "ENT", price: 9.75, description: "Relieves eye itching due to allergies.", stock: 100, expiryDate: new Date("2026-12-31"), manufacturer: "GlobalPharma", batchNumber: "ENT010" },
];

const addMedicines = async () => {
  try {
    await mongoose.connect(url);
    console.log("Connected to MongoDB");

    for (const med of medicines) {
      const newMedicine = new Medicine(med);
      await newMedicine.save();
      console.log(`Added medicine: ${med.name}`);
    }

    console.log("All medicines added successfully");
  } catch (error) {
    console.error("Error adding medicines:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

addMedicines();
