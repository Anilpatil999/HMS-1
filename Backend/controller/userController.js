import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import User from "../model/userModel.js";
import Appointment from "../model/appointmentModel.js";
import Bill from "../model/billModel.js";
import Notification from "../model/notificationModel.js";
import Prescription from "../model/prescriptionModel.js";
import { jsontoken } from "../utils/token.js";
import cloudinary from "cloudinary";

export const createUserController = errorHandleMiddleware(
  async (req, res, next) => {
    const { firstName, lastName, email, nic, dob, password, gender, phone } =
      req.body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !nic ||
      !dob ||
      !gender ||
      !password
    ) {
      return next(new ErrorHandler("Please fill out the entire form.", 400));
    }

    const isRegistered = await User.findOne({ email });
    if (isRegistered) {
      return next(
        new ErrorHandler("Patient already registered. Please login.", 400)
      );
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      nic,
      dob,
      password,
      gender,
      phone,
      role: "Patient",
    });

    jsontoken(user, "User created successfully", 201, res);
  }
);

// login controller
export const loginUserController = errorHandleMiddleware(
  async (req, res, next) => {
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return next(new ErrorHandler("Please fill full form", 400));
    }
    // if ß
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return next(new ErrorHandler("Invalid Email or Password", 401));
    }
    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      return next(new ErrorHandler("Invalid Email or Password", 401));
    }
    if (role !== user.role) {
      return next(
        new ErrorHandler("This Email Role and User Role is not match", 401)
      );
    }

    jsontoken(user, "User Login Successfully", 200, res);
  }
);
// create a json web token for patient amin and doctor

// create new admin
export const createAdminController = errorHandleMiddleware(
  async (req, res, next) => {
    const { firstName, lastName, email, phone, password, nic, dob, gender } =
      req.body;
    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !password ||
      !nic ||
      !dob ||
      !gender
    ) {
      return next(new ErrorHandler("Please fill full from !", 400));
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ErrorHandler("This Email Already Register", 400));
    }
    const admin = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      nic,
      dob,
      gender,
      role: "Admin",
    });
    res.status(201).send({
      success: true,
      message: "Admin Register Successfully",
      admin,
    });
  }
);

// create new Doctor
export const createNewDoctorController = errorHandleMiddleware(
  async (req, res, next) => {
    if (!req.files || Object.keys(req.files).length === 0) {
      return next(new ErrorHandler("Doctor Images Required", 404));
    }
    const { docImage } = req.files;
    const allowedFormats = ["image/png", "image/jpeg", "image/webp"];
    if (!allowedFormats.includes(docImage.mimetype)) {
      return next(new ErrorHandler("File Format Not Supported !", 400));
    }
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      gender,
      nic,
      dob,
      doctorDepartment,
    } = req.body;
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !phone ||
      !gender ||
      !nic ||
      !dob ||
      !doctorDepartment ||
      !docImage
    ) {
      return next(new ErrorHandler("PLease Fill Full Form", 400));
    }
    const register = await User.findOne({ email });
    if (register) {
      return next(
        new ErrorHandler(`This Email Already Register a ${register.role}`, 400)
      );
    }
    // code for cloudinary
    const cloudinaryResponse = await cloudinary.uploader.upload(
      docImage.tempFilePath
    );
    if (!cloudinaryResponse || cloudinaryResponse.error) {
      console.log(
        "Cloudinary Error:",
        cloudinaryResponse.error || "Unknown Cloudinary error"
      );
      return next(
        new ErrorHandler("Falied to upload image to cloudinary ", 404)
      );
    }
    const doctor = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      nic,
      dob,
      gender,
      role: "Doctor",
      doctorDepartment,
      docImage: {
        public_id: cloudinaryResponse.public_id,
        url: cloudinaryResponse.secure_url,
      },
    });
    res.status(201).send({
      success: true,
      message: "New Doctor Register",
      doctor,
    });
  }
);
// please setup cloudinary for image upload

// get all doctor
export const getAllDoctorController = errorHandleMiddleware(
  async (req, res, next) => {
    const doctor = await User.find({ role: "Doctor" });

    if (doctor.length === 0) {
      return next(new ErrorHandler("Doctor Not Found", 404));
    }

    res.status(200).send({
      success: true,
      message: "Doctors fetched successfully",
      doctor,
    });
  }
);

// get all Patient
export const getAllPatientController = errorHandleMiddleware(
  async (req, res, next) => {
    const patients = await User.find({ role: "Patient" });
    if (patients.length === 0) {
      return next(new ErrorHandler("Patient Not Found", 404));
    }
    res.status(200).send({
      success: true,
      message: "Patients fetched successfully",
      patient: patients,
    });
  }
);

// get single patient
export const getSinglePtientController = errorHandleMiddleware(
  async (req, res, next) => {
    const user = req.user;
    res.status(200).send({
      success: true,
      message: "Get Single Patient Successfully",
      user,
    });
  }
);

// logOut admin
export const logOutAdmin = errorHandleMiddleware(async (req, res, next) => {
  res
    .status(200)
    .cookie("adminToken", null, {
      httpOnly: true,
      expires: new Date(Date.now()),
    })
    .send({
      success: true,
      message: "Admin Logged Out Successfully",
    });
});

// logOut patient
export const logOutPatient = errorHandleMiddleware(async (req, res, next) => {
  res
    .status(200)
    .cookie("patientToken", null, {
      httpOnly: true,
      expires: new Date(Date.now()),
    })
    .send({
      success: true,
      message: "Patient Logged Out Successfully",
    });
});

// logOut doctor
export const logOutDoctor = errorHandleMiddleware(async (req, res, next) => {
  res
    .status(200)
    .cookie("doctorToken", null, {
      httpOnly: true,
      expires: new Date(Date.now()),
    })
    .send({
      success: true,
      message: "Doctor Logged Out Successfully",
    });
});

// delete single Doctor controller
export const deleteDoctorController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    // find the doctor by id and role doctor
    const doctor = await User.findOneAndDelete({ _id: id, role: "Doctor" });
    if (!doctor) {
      return next(new ErrorHandler("Doctor Not Found ", 404));
    }
    res.status(200).send({
      success: true,
      message: "Doctor Delete Successfully",
    });
  }
);

// delete single Patient controller
export const deletePatientController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    // find the patient by id and role patient
    const patient = await User.findOneAndDelete({ _id: id, role: "Patient" });
    if (!patient) {
      return next(new ErrorHandler("Patient Not Found ", 404));
    }
    res.status(200).send({
      success: true,
      message: "Patient Delete Successfully",
    });
  }
);

// create new Pharmacist
export const createNewPharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      gender,
      nic,
      dob,
      pharmacyLicense,
    } = req.body;
    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !phone ||
      !gender ||
      !nic ||
      !dob ||
      !pharmacyLicense
    ) {
      return next(new ErrorHandler("Please Fill Full Form", 400));
    }
    const register = await User.findOne({ email });
    if (register) {
      return next(
        new ErrorHandler(`This Email Already Register a ${register.role}`, 400)
      );
    }
    const pharmacist = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      nic,
      dob,
      gender,
      role: "Pharmacist",
      pharmacyLicense,
    });
    res.status(201).send({
      success: true,
      message: "New Pharmacist Register",
      pharmacist,
    });
  }
);

// get single admin
export const getSingleAdminController = errorHandleMiddleware(
  async (req, res, next) => {
    const user = req.user;
    res.status(200).send({
      success: true,
      message: "Get Single Admin Successfully",
      user,
    });
  }
);

// get single doctor
export const getSingleDoctorController = errorHandleMiddleware(
  async (req, res, next) => {
    const user = req.user;
    res.status(200).send({
      success: true,
      message: "Get Single Doctor Successfully",
      user,
    });
  }
);

// get single pharmacist
export const getSinglePharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const user = req.user;
    res.status(200).send({
      success: true,
      message: "Get Single Pharmacist Successfully",
      user,
    });
  }
);

// logOut pharmacist
export const logOutPharmacist = errorHandleMiddleware(async (req, res, next) => {
  res
    .status(200)
    .cookie("pharmacistToken", null, {
      httpOnly: true,
      expires: new Date(Date.now()),
    })
    .send({
      success: true,
      message: "Pharmacist Logged Out Successfully",
    });
});

// delete single Pharmacist controller
export const deletePharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const pharmacist = await User.findOneAndDelete({ _id: id, role: "Pharmacist" });
    if (!pharmacist) {
      return next(new ErrorHandler("Pharmacist Not Found ", 404));
    }
    res.status(200).send({
      success: true,
      message: "Pharmacist Delete Successfully",
    });
  }
);

// get all pharmacists
export const getAllPharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const pharmacist = await User.find({ role: "Pharmacist" });

    if (pharmacist.length === 0) {
      return next(new ErrorHandler("Pharmacist Not Found", 404));
    }

    res.status(200).send({
      success: true,
      message: "Pharmacists fetched successfully",
      pharmacist,
    });
  }
);

// Get patient stats for overview
export const getPatientStatsController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;

    const upcomingAppointments = await Appointment.countDocuments({
      patientId,
      appointment_date: { $gte: new Date() },
      status: { $in: ['Pending', 'Accepted'] }
    });

    const pastVisits = await Appointment.countDocuments({
      patientId,
      appointment_date: { $lt: new Date() },
      status: 'Accepted'
    });

    const pendingBills = await Bill.countDocuments({
      patientId,
      status: 'Unpaid'
    });

    const unreadNotifications = await Notification.countDocuments({
      patientId,
      isRead: false
    });

    // Monthly appointment data for chart
    const chartData = await Appointment.aggregate([
      { $match: { patientId, status: 'Accepted' } },
      {
        $group: {
          _id: { $month: "$appointment_date" },
          appointments: { $sum: 1 }
        }
      },
      {
        $project: {
          month: {
            $switch: {
              branches: [
                { case: { $eq: ["$_id", 1] }, then: "Jan" },
                { case: { $eq: ["$_id", 2] }, then: "Feb" },
                { case: { $eq: ["$_id", 3] }, then: "Mar" },
                { case: { $eq: ["$_id", 4] }, then: "Apr" },
                { case: { $eq: ["$_id", 5] }, then: "May" },
                { case: { $eq: ["$_id", 6] }, then: "Jun" },
                { case: { $eq: ["$_id", 7] }, then: "Jul" },
                { case: { $eq: ["$_id", 8] }, then: "Aug" },
                { case: { $eq: ["$_id", 9] }, then: "Sep" },
                { case: { $eq: ["$_id", 10] }, then: "Oct" },
                { case: { $eq: ["$_id", 11] }, then: "Nov" },
                { case: { $eq: ["$_id", 12] }, then: "Dec" }
              ],
              default: "Unknown"
            }
          },
          appointments: 1
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    const recentAppointments = await Appointment.find({
      patientId,
      status: 'Accepted'
    })
    .populate('doctor', 'firstName lastName')
    .sort({ appointment_date: -1 })
    .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        upcomingAppointments,
        pastVisits,
        pendingBills,
        unreadNotifications,
      },
      chartData,
      recentAppointments,
    });
  }
);

// Get doctor stats for overview
export const getDoctorStatsController = errorHandleMiddleware(
  async (req, res, next) => {
    const doctorId = req.user._id;

    const totalPatients = await Appointment.distinct('patientId', { doctorId }).then(ids => ids.length);

    const todaysAppointments = await Appointment.countDocuments({
      doctorId,
      appointment_date: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999))
      }
    });

    const pendingAppointments = await Appointment.countDocuments({
      doctorId,
      status: 'Pending'
    });

    const totalPrescriptions = await Prescription.countDocuments({ doctorId });

    // Monthly appointment data for chart
    const chartData = await Appointment.aggregate([
      { $match: { doctorId, status: 'Accepted' } },
      {
        $addFields: {
          parsed_date: { $dateFromString: { dateString: "$appointment_date" } }
        }
      },
      {
        $group: {
          _id: { $month: "$parsed_date" },
          appointments: { $sum: 1 }
        }
      },
      {
        $project: {
          month: {
            $switch: {
              branches: [
                { case: { $eq: ["$_id", 1] }, then: "Jan" },
                { case: { $eq: ["$_id", 2] }, then: "Feb" },
                { case: { $eq: ["$_id", 3] }, then: "Mar" },
                { case: { $eq: ["$_id", 4] }, then: "Apr" },
                { case: { $eq: ["$_id", 5] }, then: "May" },
                { case: { $eq: ["$_id", 6] }, then: "Jun" },
                { case: { $eq: ["$_id", 7] }, then: "Jul" },
                { case: { $eq: ["$_id", 8] }, then: "Aug" },
                { case: { $eq: ["$_id", 9] }, then: "Sep" },
                { case: { $eq: ["$_id", 10] }, then: "Oct" },
                { case: { $eq: ["$_id", 11] }, then: "Nov" },
                { case: { $eq: ["$_id", 12] }, then: "Dec" }
              ],
              default: "Unknown"
            }
          },
          appointments: 1
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        todaysAppointments,
        pendingAppointments,
        totalPrescriptions,
      },
      chartData,
    });
  }
);

// Get available doctors
export const getAvailableDoctorsController = errorHandleMiddleware(
  async (req, res, next) => {
    const doctors = await User.find({ role: "Doctor" })
      .select("firstName lastName email phone doctorDepartment docImage")
      .sort({ firstName: 1 });

    res.status(200).json({
      success: true,
      doctors,
    });
  }
);

// Get medicine history for patient
export const getMedicineHistoryController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;

    const prescriptions = await Prescription.find({ patientId })
      .populate('doctorId', 'firstName lastName')
      .populate('appointmentId', 'appointment_date department')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      prescriptions,
    });
  }
);

// Update doctor profile
export const updateDoctorProfileController = errorHandleMiddleware(
  async (req, res, next) => {
    const doctor = req.user;
    const {
      firstName,
      lastName,
      email,
      phone,
      doctorDepartment,
      experience,
      qualifications,
      about,
    } = req.body;

    // Handle image upload if provided
    if (req.files && req.files.docImage) {
      const { docImage } = req.files;
      const allowedFormats = ["image/png", "image/jpeg", "image/webp"];
      if (!allowedFormats.includes(docImage.mimetype)) {
        return next(new ErrorHandler("File Format Not Supported!", 400));
      }

      // Delete old image from cloudinary if exists
      if (doctor.docImage && doctor.docImage.public_id) {
        await cloudinary.uploader.destroy(doctor.docImage.public_id);
      }

      // Upload new image
      const cloudinaryResponse = await cloudinary.uploader.upload(
        docImage.tempFilePath
      );
      if (!cloudinaryResponse || cloudinaryResponse.error) {
        console.log(
          "Cloudinary Error:",
          cloudinaryResponse.error || "Unknown Cloudinary error"
        );
        return next(
          new ErrorHandler("Failed to upload image to cloudinary", 500)
        );
      }

      doctor.docImage = {
        public_id: cloudinaryResponse.public_id,
        url: cloudinaryResponse.secure_url,
      };
    }

    // Update other fields
    if (firstName) doctor.firstName = firstName;
    if (lastName) doctor.lastName = lastName;
    if (email) doctor.email = email;
    if (phone) doctor.phone = phone;
    if (doctorDepartment) doctor.doctorDepartment = doctorDepartment;
    if (experience !== undefined) doctor.experience = experience;
    if (qualifications) doctor.qualifications = qualifications;
    if (about) doctor.about = about;

    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Doctor profile updated successfully",
      doctor,
    });
  }
);
