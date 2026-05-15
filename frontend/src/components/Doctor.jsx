import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import axios from "axios";
import { toast } from "react-toastify";
import { X, Star } from "lucide-react";

const Doctor = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:3030/api/v1/user/doctors/available"
        );

        setDoctors(data.doctors || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to fetch doctors."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const settings = {
    dots: true,
    infinite: true,
    speed: 600,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: true,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 768, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <div className="max-w-[1500px] mx-auto py-16 px-4 bg-gradient-to-b from-gray-50 to-white">

      {/* SECTION TITLE */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-500 mb-4">
          Doctors & Specialists
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Meet our highly qualified medical professionals dedicated to providing exceptional care.
        </p>
      </div>

      {/* LOADING SKELETON */}
      {loading ? (
        <div className="flex flex-wrap justify-center gap-8 mt-10">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white shadow-xl w-[380px] h-[500px] rounded-2xl animate-pulse border border-gray-100"
            >
              <div className="bg-gray-300 h-48 rounded-t-2xl"></div>
              <div className="p-6 space-y-4">
                <div className="h-5 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Slider {...settings} className="w-full mt-10">
          {doctors.map((item) => (
            <div
              key={item._id}
              className="flex justify-center items-center p-4"
            >
              <div
                className="bg-white shadow-2xl rounded-2xl overflow-hidden w-[380px] h-[500px] flex flex-col transition-all duration-500 hover:scale-105 hover:shadow-3xl cursor-pointer border border-gray-100"
                onClick={() => setSelectedDoctor(item)}
              >
                {/* IMAGE */}
                <div className="h-48 overflow-hidden">
                  <img
                    src={item.docImage?.url || "/default-doctor.png"}
                    alt={`${item.firstName} ${item.lastName}`}
                    className="object-cover w-full h-full"
                  />
                </div>

                {/* CARD CONTENT */}
                <div className="p-6 bg-gradient-to-b from-white to-gray-50 flex flex-col justify-between flex-grow">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {item.firstName} {item.lastName}
                    </h3>

                    <p className="text-sm font-medium text-blue-600 mb-1 uppercase tracking-wide">
                      {item.doctorDepartment || "General Medicine"}
                    </p>

                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-semibold">Experience:</span>{" "}
                      {item.experience || "5+ years"}
                    </p>

                    <p className="text-sm text-gray-600 mb-3">
                      <span className="font-semibold">Available:</span>{" "}
                      {item.availableDays || "Mon - Fri"}
                    </p>

                    <div className="flex items-center mb-3">
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={16} fill="currentColor" />
                        ))}
                      </div>
                      <span className="text-sm text-gray-500 ml-2">(4.8)</span>
                    </div>
                  </div>

                  {/* VIEW PROFILE (no double-click bug) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDoctor(item);
                    }}
                    className="mt-4 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      )}

      {/* MODAL */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 relative">

            {/* CLOSE BUTTON */}
            <button
              className="absolute top-6 right-6 text-gray-400 hover:text-red-500 transition-colors duration-200"
              onClick={() => setSelectedDoctor(null)}
            >
              <X size={28} />
            </button>

            {/* MODAL CONTENT */}
            <div className="flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full overflow-hidden shadow-xl mb-6 border-4 border-blue-100">
                <img
                  src={selectedDoctor.docImage?.url || "/default-doctor.png"}
                  alt={selectedDoctor.firstName}
                  className="w-full h-full object-cover"
                />
              </div>

              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
              </h2>

              <p className="text-lg font-medium text-blue-600 mb-4 uppercase tracking-wide">
                {selectedDoctor.doctorDepartment || "General Medicine"}
              </p>

              <div className="space-y-2 text-gray-700 mb-6">
                <p>
                  <span className="font-semibold">Experience:</span>{" "}
                  {selectedDoctor.experience || "Not specified"}
                </p>
                <p>
                  <span className="font-semibold">Qualification:</span>{" "}
                  {selectedDoctor.qualification || "Not specified"}
                </p>
                <p>
                  <span className="font-semibold">Languages:</span>{" "}
                  {selectedDoctor.languages || "Not specified"}
                </p>
                <p>
                  <span className="font-semibold">Available:</span>{" "}
                  {selectedDoctor.availableDays || "Not specified"}
                </p>
              </div>

              <div className="flex items-center justify-center mb-6">
                <div className="flex text-yellow-400 mr-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={20} fill="currentColor" />
                  ))}
                </div>
                <span className="text-lg font-semibold text-gray-800">
                  4.8 (120 reviews)
                </span>
              </div>

              <button
                className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                onClick={() => toast.info("Register first to book")}
              >
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Doctor;
