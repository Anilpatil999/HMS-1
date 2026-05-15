import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaPen } from "react-icons/fa";

const AppointmentForm = ({ patient }) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nic, setNic] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [department, setDepartment] = useState("Pediatrics");
  const [doctorId, setDoctorId] = useState("");
const [address, setAddress] = useState("");
  const minDate = new Date().toISOString().split('T')[0];
  const [hasVisited, setHasVisited] = useState(false);
  const [appointmentTime, setAppointmentTime] = useState("");
  const [availableTimes, setAvailableTimes] = useState([]);
  const [hasUserSelectedTime, setHasUserSelectedTime] = useState(false);

  // Edit states for the specified fields
  const [isFirstNameEditable, setIsFirstNameEditable] = useState(false);
  const [isLastNameEditable, setIsLastNameEditable] = useState(false);
  const [isEmailEditable, setIsEmailEditable] = useState(false);
  const [isPhoneEditable, setIsPhoneEditable] = useState(false);
  const [isNicEditable, setIsNicEditable] = useState(false);
  const [isDobEditable, setIsDobEditable] = useState(false);
  const [isGenderEditable, setIsGenderEditable] = useState(false);
  const [isAddressEditable, setIsAddressEditable] = useState(false);

  const departmentsArray = [
    "Pediatrics",
    "Orthopedics",
    "Cardiology",
    "Neurology",
    "Oncology",
    "Radiology",
    "physiotherapy",
    "Dermatology",
    "ENT",
  ];

  const [doctors, setDoctors] = useState([]);
  useEffect(() => {
    const fetchDoctor = async () => {
      const { data } = await axios.get(
        "http://localhost:3030/api/v1/user/get-all-doctor",
        { withCredentials: true }
      );
      setDoctors(data?.doctor);
    };
    fetchDoctor();
  }, []);

  // Fetch available times when doctor or date changes
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!doctorId || !appointmentDate) {
        setAvailableTimes([]);
        return;
      }

      try {
        const { data } = await axios.get(
          `http://localhost:3030/api/v1/appointments/doctor-availability/${doctorId}/${appointmentDate}`,
          { withCredentials: true }
        );

        const slots = data.availableSlots || [];
        setAvailableTimes(slots);

        if (slots.length === 0) {
          toast.warning(
            "No slots available for this doctor on selected date. Try another date or doctor."
          );
        }

        // Only clear if current selection is not in the refreshed slot list.
        setAppointmentTime((prev) => (prev && slots.includes(prev) ? prev : ""));
      } catch (error) {
        console.error("Availability error:", error);
        toast.error("Failed to fetch availability");
        setAvailableTimes([]);
        setAppointmentTime("");
      }
    };

    fetchAvailability();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId, appointmentDate]);

  // Auto-fill patient details
  useEffect(() => {
    if (patient) {
      setFirstName(patient.firstName || "");
      setLastName(patient.lastName || "");
      setEmail(patient.email || "");
      setPhone(patient.phone || "");
      setNic(patient.nic || "");
      setDob(patient.dob ? new Date(patient.dob).toISOString().split('T')[0] : "");
      setGender(patient.gender || "");
      setAddress(patient.address || "");
    }
  }, [patient]);

  // Enable editing for new users
  useEffect(() => {
    if (!patient) {
      setIsFirstNameEditable(true);
      setIsLastNameEditable(true);
      setIsEmailEditable(true);
      setIsPhoneEditable(true);
      setIsNicEditable(true);
      setIsDobEditable(true);
      setIsGenderEditable(true);
      setIsAddressEditable(true);
    }
  }, [patient]);

  // Prefill from AvailableDoctors
  useEffect(() => {
    const tempDoctor = localStorage.getItem('tempDoctor');
    if (tempDoctor) {
      const doctor = JSON.parse(tempDoctor);
      setDoctorId(doctor.id);
      setDepartment(doctor.dept);
      localStorage.removeItem('tempDoctor');
      toast.info("Doctor pre-selected from available doctors list");
    }
  }, []);

  const handleAppointment = async (e) => {
    e.preventDefault();
    if (!appointmentTime) {
      toast.error("Please select appointment time");
      return;
    }
    try {
      const hasVisitedBool = Boolean(hasVisited);
      const payload = {
        firstName,
        lastName,
        email,
        phone,
        nic,
        dob,
        gender,
        appointment_date: appointmentDate,
        appointment_time: appointmentTime.trim(),
        department,
        doctorId,
        hasVisited: hasVisitedBool,
        address,
      };

      // Debug visibility (helps confirm what is actually being sent)
      console.log("Creating appointment payload (appointment_time):", payload.appointment_time);

      const { data } = await axios.post(
        "http://localhost:3030/api/v1/appointments/create-appointment",
        payload,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      toast.success(data.message);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setNic("");
      setDob("");
      setGender("");
      setAppointmentDate("");
      setAppointmentTime("");
      setDepartment("");
      setHasVisited(false);
      setAddress("");
      setAvailableTimes([]);
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-blue-600">Book New Appointment</h2>
      <form className="space-y-6" onSubmit={handleAppointment}>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative w-full md:w-1/2">
            <input
              type="text"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={!isFirstNameEditable}
              className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isFirstNameEditable ? 'bg-gray-100' : ''}`}
            />
            <FaPen
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer hover:text-blue-500"
              onClick={() => setIsFirstNameEditable(!isFirstNameEditable)}
            />
          </div>
          <div className="relative w-full md:w-1/2">
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={!isLastNameEditable}
              className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isLastNameEditable ? 'bg-gray-100' : ''}`}
            />
            <FaPen
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer hover:text-blue-500"
              onClick={() => setIsLastNameEditable(!isLastNameEditable)}
            />
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative w-full md:w-1/2">
            <input
              type="text"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isEmailEditable}
              className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isEmailEditable ? 'bg-gray-100' : ''}`}
            />
            <FaPen
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer hover:text-blue-500"
              onClick={() => setIsEmailEditable(!isEmailEditable)}
            />
          </div>
          <div className="relative w-full md:w-1/2">
            <input
              type="number"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={!isPhoneEditable}
              className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isPhoneEditable ? 'bg-gray-100' : ''}`}
            />
            <FaPen
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer hover:text-blue-500"
              onClick={() => setIsPhoneEditable(!isPhoneEditable)}
            />
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative w-full md:w-1/2">
            <input
              type="number"
              placeholder="NIC"
              value={nic}
              onChange={(e) => setNic(e.target.value)}
              disabled={!isNicEditable}
              className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isNicEditable ? 'bg-gray-100' : ''}`}
            />
            <FaPen
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer hover:text-blue-500"
              onClick={() => setIsNicEditable(!isNicEditable)}
            />
          </div>
          <div className="relative w-full md:w-1/2">
            <input
              type="date"
              placeholder="Date of Birth"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              disabled={!isDobEditable}
              className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isDobEditable ? 'bg-gray-100' : ''}`}
            />
            <FaPen
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer hover:text-blue-500"
              onClick={() => setIsDobEditable(!isDobEditable)}
            />
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative w-full md:w-1/2">
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              disabled={!isGenderEditable}
              className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isGenderEditable ? 'bg-gray-100' : ''}`}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <FaPen
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer hover:text-blue-500"
              onClick={() => setIsGenderEditable(!isGenderEditable)}
            />
          </div>
          <input
            type="date"
value={appointmentDate}
            min={minDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            className="w-full md:w-1/2 p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500"
          />
          <select
            name="time"
            value={appointmentTime}
            onChange={(e) => {
              setAppointmentTime(e.target.value);
              setHasUserSelectedTime(true);
            }}
            disabled={availableTimes.length === 0}
            className="w-full md:w-1/2 p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Select Time</option>
            {availableTimes.map((time, index) => (
              <option key={index} value={time}>
                {time}
              </option>
            ))}
          </select> 
          {availableTimes.length === 0 && doctorId && appointmentDate && (
            <p className="text-sm text-red-600 mt-1">No slots available. Try another date/doctor.</p>
          )}
        </div>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setDoctorId("");
              setAppointmentTime("");
              setAvailableTimes([]);
            }}
            className="w-full md:w-1/2 p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500"
          >
            {departmentsArray.map((depart, index) => (
              <option value={depart} key={index}>
                {depart}
              </option>
            ))}
          </select>
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            disabled={!department}
            className="w-full md:w-1/2 p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Doctor</option>
            {doctors
              .filter((doctor) => doctor.doctorDepartment === department)
              .map((doctor, index) => (
                <option
                  value={doctor._id}
                  key={index}
                >
                  {doctor.firstName} {doctor.lastName}
                </option>
              ))}
          </select>
        </div>
        <div className="relative">
          <textarea
            rows="4"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Address"
            disabled={!isAddressEditable}
            className={`w-full p-3 border border-gray-300 bg-white rounded-md outline-none shadow-md focus:ring-2 focus:ring-blue-500 ${!isAddressEditable ? 'bg-gray-100' : ''}`}
          />
          <FaPen
            className="absolute right-3 top-3 text-gray-500 cursor-pointer hover:text-blue-500"
            onClick={() => setIsAddressEditable(!isAddressEditable)}
          />
        </div>
        <div className="flex items-center text-center justify-center gap-4 mb-4">
          <p className="mb-0 text-center cursor-pointer justify-center">
            Have you visited before?
          </p>
          <input
            type="checkbox"
            checked={hasVisited}
            onChange={(e) => setHasVisited(e.target.checked)}
            className="w-6 h-6 rounded-full "
          />
        </div>
        <button
          type="submit"
          disabled={!appointmentTime}
          className="w-full bg-blue-500 disabled:bg-gray-400 text-white py-3 px-6 rounded-lg hover:bg-blue-600 hover:scale-105 shadow-md hover:shadow-lg transition-all duration-300 disabled:cursor-not-allowed disabled:transform-none"
        >
          Book Appointment ({availableTimes.length} slots available)
        </button>
      </form>
    </div>
  );
};

export default AppointmentForm;
