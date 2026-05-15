import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import User from "../model/userModel.js";
import Appointment from "../model/appointmentModel.js";
import Bill from "../model/billModel.js";
import Notification from "../model/notificationModel.js";

// Get patient profile
export const getPatientProfileController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const patient = await User.findById(patientId).select("-password");

    if (!patient) {
      return next(new ErrorHandler("Patient not found", 404));
    }

    res.status(200).json({
      success: true,
      patient,
    });
  }
);

// Update patient profile
export const updatePatientProfileController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const {
      firstName,
      lastName,
      phone,
      address,
      emergencyContact,
      medicalHistory,
      allergies,
      bloodGroup,
    } = req.body;

    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;
    if (emergencyContact) updateData.emergencyContact = emergencyContact;
    if (medicalHistory) updateData.medicalHistory = medicalHistory;
    if (allergies) updateData.allergies = allergies;
    if (bloodGroup) updateData.bloodGroup = bloodGroup;

    const patient = await User.findByIdAndUpdate(
      patientId,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!patient) {
      return next(new ErrorHandler("Patient not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      patient,
    });
  }
);

// Get patient appointments
export const getPatientAppointmentsController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const appointments = await Appointment.find({ patientId })
      .populate("doctorId", "firstName lastName doctorDepartment")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      appointments,
    });
  }
);

// Get patient stats for overview
export const getPatientStatsController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;

    // Total appointments
    const totalAppointments = await Appointment.countDocuments({ patientId });

    // Past visits (completed appointments)
    const pastVisits = await Appointment.countDocuments({
      patientId,
      status: "Completed"
    });

    // Available doctors count
    const availableDoctors = await User.countDocuments({
      role: "Doctor",
      // Add availability logic if needed
    });

    // Medicine history count (from prescriptions)
    const medicineHistoryCount = await Appointment.countDocuments({
      patientId,
      status: "Completed",
      prescription: { $exists: true, $ne: "" }
    });

    // Recent notifications
    const recentNotifications = await Notification.find({
      recipientId: patientId
    })
      .sort({ createdAt: -1 })
      .limit(5);

    // Upcoming appointments
    const upcomingAppointments = await Appointment.find({
      patientId,
      appointmentDate: { $gte: new Date() },
      status: { $in: ["Pending", "Confirmed"] }
    })
      .populate("doctorId", "firstName lastName doctorDepartment")
      .sort({ appointmentDate: 1 })
      .limit(3);

    // Recent bills
    const recentBills = await Bill.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(3);

    res.status(200).json({
      success: true,
      stats: {
        totalAppointments,
        pastVisits,
        availableDoctors,
        medicineHistoryCount,
        recentNotifications,
        upcomingAppointments,
        recentBills,
      },
    });
  }
);
