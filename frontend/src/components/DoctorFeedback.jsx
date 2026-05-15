import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const DoctorFeedback = () => {
  const [feedback, setFeedback] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalFeedback, setTotalFeedback] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/feedback/doctor/me",
          { withCredentials: true }
        );
        setFeedback(data.feedback);
        setAverageRating(data.averageRating);
        setTotalFeedback(data.totalFeedback);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch feedback");
      } finally {
        setLoading(false);
      }
    };

    fetchFeedback();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading feedback...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Patient Feedback</h2>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <h3 className="text-lg font-semibold text-blue-600">Average Rating</h3>
          <p className="text-3xl font-bold text-blue-800">{averageRating}</p>
          <div className="flex justify-center mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`text-xl ${star <= Math.round(averageRating) ? 'text-yellow-400' : 'text-gray-300'}`}
              >
                ★
              </span>
            ))}
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <h3 className="text-lg font-semibold text-green-600">Total Feedback</h3>
          <p className="text-3xl font-bold text-green-800">{totalFeedback}</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 text-center">
          <h3 className="text-lg font-semibold text-purple-600">Response Rate</h3>
          <p className="text-3xl font-bold text-purple-800">
            {totalFeedback > 0 ? '100%' : '0%'}
          </p>
        </div>
      </div>

      {/* Feedback List */}
      {feedback.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No feedback received yet</p>
      ) : (
        <div className="space-y-4">
          {feedback.map((item) => (
            <div key={item._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-gray-800">
                    {item.isAnonymous ? "Anonymous Patient" : `${item.patientId.firstName} ${item.patientId.lastName}`}
                  </h4>
                  <p className="text-sm text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center">
                  <div className="flex mr-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-lg ${star <= item.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-600">({item.rating}/5)</span>
                </div>
              </div>

              <div className="mb-2">
                <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                  {item.feedbackType}
                </span>
              </div>

              {item.comment && (
                <p className="text-gray-700 bg-gray-50 rounded-lg p-3">{item.comment}</p>
              )}

              {item.appointmentId && (
                <div className="mt-2 text-sm text-gray-500">
                  Related to appointment on {new Date(item.appointmentId.appointment_date).toLocaleDateString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorFeedback;
