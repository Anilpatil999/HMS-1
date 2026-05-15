import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Feedback from "../model/feedbackModel.js";
import Appointment from "../model/appointmentModel.js";

// Submit feedback
export const submitFeedbackController = errorHandleMiddleware(
  async (req, res, next) => {
    const { appointmentId, doctorId, rating, feedbackType, comment, isAnonymous = false } = req.body;
    const patientId = req.user._id;

    // If appointmentId is provided, verify it belongs to the patient
    if (appointmentId) {
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment) {
        return next(new ErrorHandler("Appointment not found", 404));
      }
      if (appointment.patientId.toString() !== patientId.toString()) {
        return next(new ErrorHandler("Unauthorized to provide feedback for this appointment", 403));
      }
    }

    const feedback = await Feedback.create({
      patientId,
      doctorId,
      appointmentId,
      rating,
      feedbackType,
      comment,
      isAnonymous,
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback,
    });
  }
);

// Get patient feedback
export const getPatientFeedbackController = errorHandleMiddleware(
  async (req, res, next) => {
    const patientId = req.user._id;
    const feedback = await Feedback.find({ patientId })
      .populate("doctorId", "firstName lastName doctorDepartment")
      .populate("appointmentId", "appointment_date department")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      feedback,
    });
  }
);

// Get feedback for doctor (admin/doctor view)
export const getDoctorFeedbackController = errorHandleMiddleware(
  async (req, res, next) => {
    let doctorId;

    if (req.params.doctorId) {
      // Admin viewing specific doctor's feedback
      doctorId = req.params.doctorId;
    } else {
      // Doctor viewing their own feedback
      doctorId = req.user._id;
    }

    const feedback = await Feedback.find({ doctorId, status: "Active" })
      .populate("patientId", "firstName lastName")
      .populate("appointmentId", "appointment_date")
      .sort({ createdAt: -1 });

    // Calculate average rating
    const ratings = feedback.map(f => f.rating);
    const averageRating = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      feedback,
      averageRating: parseFloat(averageRating),
      totalFeedback: feedback.length,
    });
  }
);

// Update feedback status (admin)
export const updateFeedbackStatusController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const { status } = req.body;

    const feedback = await Feedback.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!feedback) {
      return next(new ErrorHandler("Feedback not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Feedback status updated",
      feedback,
    });
  }
);
