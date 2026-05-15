import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const AvailableDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/user/doctors/available",
          { withCredentials: true }
        );
        setDoctors(data.doctors || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch doctors");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const handleBookAppointment = (doctor) => {
    localStorage.setItem('tempDoctor', JSON.stringify({
      id: doctor._id,
      dept: doctor.doctorDepartment
    }));
    toast.success("Doctor pre-selected. Redirecting to book appointment...");
    setTimeout(() => {
      window.location.href = '/appointment';
    }, 1000);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading doctors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 animate-slide-up">
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Available Doctors</h2>

      {doctors.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No doctors available</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <div
              key={doctor._id}
              className="bg-gray-50 rounded-lg p-6 hover:shadow-lg transition-all duration-300 hover:scale-105"
            >
              <div className="flex items-center mb-4">
                <img
                  src={doctor.docImage?.url || "/default-doctor.png"}
                  alt="Doctor"
                  className="w-16 h-16 rounded-full object-cover mr-4"
                />
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Dr. {doctor.firstName} {doctor.lastName}
                  </h3>
                  <p className="text-blue-600 font-medium">{doctor.doctorDepartment}</p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Email:</span> {doctor.email}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Phone:</span> {doctor.phone}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Experience:</span> {doctor.experience || "N/A"} years
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Qualifications:</span> {doctor.qualifications || "N/A"}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedDoctor(doctor)}
                  className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  View Details
                </button>
                <button
                  onClick={() => handleBookAppointment(doctor)}
                  className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Doctor Details Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <img
                src={selectedDoctor.docImage?.url || "/default-doctor.png"}
                alt="Doctor"
                className="w-20 h-20 rounded-full object-cover mr-4"
              />
              <div>
                <h3 className="text-xl font-semibold text-gray-800">
                  Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                </h3>
                <p className="text-blue-600 font-medium">{selectedDoctor.doctorDepartment}</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <p className="text-gray-600">
                <span className="font-medium">Email:</span> {selectedDoctor.email}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Phone:</span> {selectedDoctor.phone}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Experience:</span> {selectedDoctor.experience || "N/A"} years
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Qualifications:</span> {selectedDoctor.qualifications || "N/A"}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">About:</span> {selectedDoctor.about || "No additional information available."}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleBookAppointment(selectedDoctor)}
                className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all duration-300"
              >
                Book Appointment
              </button>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all duration-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailableDoctors;
