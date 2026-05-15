import React from "react";
import hms from "../assets/hms.jpg";

const Hero = () => {
  return (
    <div className="max-w-[1540px] mx-auto pt-24 flex flex-col items-center">
      <div className="w-[1500px] h-[600px] mx-auto py-4">
        <div className="relative w-full h-full group">
          <div
            className="absolute w-full h-full bg-white/50 rounded-xl
            text-black flex flex-col justify-center items-center opacity-0
            group-hover:opacity-100 transition-opacity duration-500 ease-in-out"
          >
            <div className="text-center bg-gradient-to-r from-blue-50 to-blue-100 py-10 rounded-2xl shadow-lg">
              <h1 className="font-extrabold text-5xl text-blue-700 mb-4">
Clinic
              </h1>
              <p className="text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed px-6">
                Welcome to Clinic, your trusted healthcare companion. We are dedicated to providing comprehensive medical services and compassionate care to our patients.
              </p>
            </div>
          </div>
          <img
            className="w-full h-full object-cover rounded-xl bg-red-600/50 group-hover:bg-transparent transition-all duration-500 ease-in-out"
            src={hms}
            alt="Hospital"
          />
        </div>
      </div>
    </div>
  );
};

export default Hero;
