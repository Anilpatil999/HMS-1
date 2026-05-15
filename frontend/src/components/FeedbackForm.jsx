import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const FeedbackForm = ({ appointmentId, doctorId, onClose }) => {
  const [formData, setFormData] = useState({
    rating: 5,
    feedbackType: "Doctor",
    comment: "",
    isAnonymous: false,
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.comment.trim()) {
      toast.error("Please provide feedback comment");
      return;
    }

    setLoading(true);
    try {
      const feedbackData = {
        ...formData,
        appointmentId,
        doctorId,
      };

      const { data } = await axios.post(
        "http://localhost:3030/api/v1/feedback/submit",
        feedbackData,
        { withCredentials: true }
      );

      toast.success("Feedback submitted successfully!");
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Submit Feedback</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Feedback Type</label>
            <select
              name="feedbackType"
              value={formData.feedbackType}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
            >
              <option value="Doctor">Doctor</option>
              <option value="Service">Service</option>
              <option value="Hospital">Hospital</option>
              <option value="Staff">Staff</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, rating: star }))}
                  className={`text-2xl ${star <= formData.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                >
                  ★
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-1">{formData.rating} out of 5 stars</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Comment</label>
            <textarea
              name="comment"
              value={formData.comment}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              rows="4"
              placeholder="Share your feedback..."
              required
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="isAnonymous"
              checked={formData.isAnonymous}
              onChange={handleInputChange}
              className="mr-2"
            />
            <label className="text-sm">Submit anonymously</label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400 flex-1"
            >
              {loading ? "Submitting..." : "Submit Feedback"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;
