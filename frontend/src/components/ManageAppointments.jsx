import React from "react";

const ManageAppointments = ({ appointments, onUpdateStatus, onPrescribe, prescribedAppointments = new Set() }) => {
  const pendingAppointments = appointments.filter(apt => apt.status === "Pending");
  const acceptedAppointments = appointments.filter(apt => apt.status === "Accepted" && !prescribedAppointments.has(apt._id));

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6">Manage Appointments</h2>

      {/* Pending Appointments */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Pending Appointments</h3>
        {pendingAppointments.length === 0 ? (
          <p className="text-gray-500">No pending appointments.</p>
        ) : (
          <div className="space-y-4">
            {pendingAppointments.map((appointment) => (
              <div key={appointment._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">
                      Patient: {appointment.firstName} {appointment.lastName}
                    </p>
                    <p className="text-sm text-gray-600">
                      Date: {appointment.appointment_date}
                    </p>
                    <p className="text-sm text-gray-600">
                      Time: N/A
                    </p>
                    <p className="text-sm text-gray-600">
                      Status: {appointment.status}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onUpdateStatus(appointment._id, "accepted")}
                      className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => onUpdateStatus(appointment._id, "rejected")}
                      className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Accepted Appointments */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Accepted Appointments</h3>
        {acceptedAppointments.length === 0 ? (
          <p className="text-gray-500">No accepted appointments.</p>
        ) : (
          <div className="space-y-4">
            {acceptedAppointments.map((appointment) => (
              <div key={appointment._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">
                      Patient: {appointment.firstName} {appointment.lastName}
                    </p>
                    <p className="text-sm text-gray-600">
                      Date: {appointment.appointment_date}
                    </p>
                    <p className="text-sm text-gray-600">
                      Time: N/A
                    </p>
                    <p className="text-sm text-gray-600">
                      Status: {appointment.status}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onPrescribe(appointment)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
                    >
                      Prescribe
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageAppointments;
