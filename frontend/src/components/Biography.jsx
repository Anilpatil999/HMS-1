import React from "react";

const Biography = () => {
  return (
    <div
      className="container py-12 px-4 mx-auto bg-blue-200 flex
   flex-col md:flex-row gap-8"
    >
      <div className="flex-1 flex items-center justify-center">
        <img
          src="https://s3.envato.com/files/354413107/2072.jpg"
          alt="whoweare"
          className="w-full h-auto object-cover rounded-md hover:scale-105"
        />
      </div>
      <div className="flex-1 flex flex-col gap-4">
        <p className="text-2xl font-bold text-gray-800 text-center ">
          Biography
        </p>
        <h3 className="text-lg font-bold text-gray-800">Who We Are</h3>
        <p className="text-lg text-gray-700">
          Our Hospital Management System (HMS) is a comprehensive software solution designed to streamline hospital operations and improve patient care. It integrates various modules to manage patient records, appointments, billing, and more, ensuring efficient workflows for healthcare providers.
        </p>
        <p className="text-lg text-gray-700">
          Built with modern technology in 2024, HMS leverages the latest advancements to provide secure, user-friendly interfaces for doctors, patients, and administrators. Our system enhances communication, reduces paperwork, and supports data-driven decision-making.
        </p>
        <p className="text-lg text-gray-700">
          Key features include patient registration, doctor scheduling, prescription management, and real-time notifications. We are committed to delivering reliable and scalable solutions that adapt to the evolving needs of healthcare facilities.
        </p>
        <p className="text-lg text-gray-700">
          This is the first phase of our Hospital Management System, focusing on core functionalities. Future updates will introduce advanced analytics, telemedicine integration, and expanded mobile support to further revolutionize healthcare management.
        </p>
      </div>
    </div>
  );
};

export default Biography;
