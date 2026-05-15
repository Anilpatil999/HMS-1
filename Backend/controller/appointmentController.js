import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Appointment from "../model/appointmentModel.js";
import User from "../model/userModel.js";

// create appiontment
export const createAppointmentController = errorHandleMiddleware(
  async (req, res, next) => {
    const {
      firstName,
      lastName,
      email,
      phone,
      nic,
      dob,
      gender,
      appointment_date,
      appointment_time,
      department,
      doctorId,
      hasVisited,
      address,
    } = req.body;

    const normalizedAppointmentTime =
      typeof appointment_time === "string" ? appointment_time.trim() : appointment_time;

    console.log(
      "createAppointmentController received appointment_time:",
      normalizedAppointmentTime
    );

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !nic ||
      !dob ||
      !gender ||
      !appointment_date ||
      !normalizedAppointmentTime ||
      !department ||
      !doctorId ||
      !address
    ) {
      return next(new ErrorHandler("Please Fill Full Form", 400));
    }

    // Validate appointment date is today or future
    const apptDate = new Date(appointment_date);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (isNaN(apptDate.getTime()) || apptDate < todayStart) {
      return next(new ErrorHandler("Appointment date must be today or in the future", 400));
    }

    // verify doctor exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== "Doctor") {
      return next(new ErrorHandler("Doctor Not Found", 400));
    }
    const patientId = req.user._id;

    // Check availability
    const existingAppointment = await Appointment.findOne({
      doctorId,
      appointment_date: apptDate,
      appointment_time: normalizedAppointmentTime,
      status: { $nin: ["Rejected"] },
    });
    if (existingAppointment) {
      return next(new ErrorHandler("Doctor not available at this time slot", 400));
    }

    // create appiontment
    const appiontment = await Appointment.create({
      firstName,
      lastName,
      email,
      phone,
      nic,
      dob,
      gender,
      appointment_date,
      appointment_time: normalizedAppointmentTime,
      department,
      doctor: { firstName: doctor.firstName, lastName: doctor.lastName },
      hasVisited,
      address,
      doctorId,
      patientId,
    });
    // response here
    res.status(201).send({
      success: true,
      message: "Appointment Send Successfully",
      appiontment,
    });
  }
);

// get all appiontment
export const getAllAppointmentController = errorHandleMiddleware(
  async (req, res, next) => {
    const appiontment = await Appointment.find();
    if (appiontment.length === 0) {
      return next(new ErrorHandler("Appointment is Not Found", 404));
    }
    // response
    res.status(200).send({
      success: true,
      message: "Get All Appointment",
      appointment: appiontment,
    });
  }
);

// delete appointment
export const deleteAppointmentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return next(new ErrorHandler("Appointment Not Found", 400));
    }
    // response
    await appointment.deleteOne();
    res.status(200).send({
      success: true,
      message: "Appointment Deleted Successfully",
    });
  }
);

// update appointment status
export const updateAppointmentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    let appointment = await Appointment.findById(id);
    if (!appointment) {
      return next(new ErrorHandler("Appointment Not Found", 400));
    }
    appointment = await Appointment.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
      useFindAndModify: false,
    });
    res.status(200).send({
      success: true,
      message: "Appointment Status Updated",
    });
  }
);

// get appointments for a specific doctor
export const getDoctorAppointmentsController = errorHandleMiddleware(
  async (req, res, next) => {
    const doctorId = req.user._id;
    const appointments = await Appointment.find({ doctorId });
    res.status(200).send({
      success: true,
      message: "Doctor Appointments Retrieved Successfully",
      appointments,
    });
  }
);

// get appointment history for a specific doctor (past appointments with details)
export const getDoctorAppointmentHistoryController = errorHandleMiddleware(
  async (req, res, next) => {
    const doctorId = req.user._id;
    const appointments = await Appointment.find({ doctorId, status: { $in: ["Accepted", "Rejected"] } })
      .populate("patientId", "firstName lastName email phone")
      .sort({ appointment_date: -1 });
    res.status(200).send({
      success: true,
      message: "Doctor Appointment History Retrieved Successfully",
      appointments,
    });
  }
);

// Get doctor availability for a specific date
export const getDoctorAvailabilityController = errorHandleMiddleware(
  async (req, res, next) => {
    const { doctorId, date } = req.params;
    const apptDateParam = new Date(date);
    const allSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
    
    // Find booked slots (non-rejected)
    const bookedAppointments = await Appointment.find({
      doctorId,
      appointment_date: apptDateParam,
      status: { $nin: ["Rejected"] }
    }).select("appointment_time");

    const bookedSlots = bookedAppointments.map(apt => apt.appointment_time);
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));

    res.status(200).send({
      success: true,
      message: "Doctor availability retrieved successfully",
      availableSlots,
      date,
      doctorId
    });
  }
);
