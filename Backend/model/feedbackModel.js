import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required"],
  },
  doctorId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
  },
  appointmentId: {
    type: mongoose.Schema.ObjectId,
    ref: "Appointment",
  },
  rating: {
    type: Number,
    required: [true, "Rating is required"],
    min: [1, "Rating must be at least 1"],
    max: [5, "Rating cannot be more than 5"],
  },
  feedbackType: {
    type: String,
    required: [true, "Feedback type is required"],
    enum: ["Doctor", "Service", "Hospital", "Staff"],
  },
  comment: {
    type: String,
    maxlength: [500, "Comment cannot exceed 500 characters"],
  },
  isAnonymous: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ["Active", "Hidden", "Reviewed"],
    default: "Active",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Feedback = mongoose.model("Feedback", feedbackSchema);
export default Feedback;
