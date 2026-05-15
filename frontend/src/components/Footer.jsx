import React from "react";
import { FaLocationArrow, FaPhone, FaSquareInstagram } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { FaFacebookSquare, FaYoutube, FaGithub } from "react-icons/fa";
import { Link } from "react-router-dom";

const Footer = () => {
  const hours = [
    { id: 1, day: "Monday", time: "9:00 AM to 11:00 PM" },
    { id: 2, day: "Tuesday", time: "9:00 AM to 11:00 PM" },
    { id: 3, day: "Wednesday", time: "9:00 AM to 11:00 PM" },
    { id: 4, day: "Thursday", time: "9:00 AM to 11:00 PM" },
    { id: 5, day: "Friday", time: "9:00 AM to 11:00 PM" },
    { id: 6, day: "Saturday", time: "9:00 AM to 11:00 PM" },
  ];

  return (
    <div className="bg-blue-100 text-black shadow-xl">
      <footer className="max-w-[1540px] mx-auto py-8 px-4">
        <div className="flex flex-wrap gap-6 justify-between">
          {/* About Section */}
          <div className="flex-1 min-w-[250px]">
<h1 className="text-2xl font-bold mb-3 text-black">
Clinic
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Our Hospital Management System streamlines hospital operations,
              enabling seamless communication between patients, doctors, and
              staff while ensuring accurate records and 24/7 accessibility for
              improved patient care.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex-1 min-w-[200px]">
            <h4 className="text-xl font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-700 hover:text-blue-600">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-700 hover:text-blue-600">
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-gray-700 hover:text-blue-600"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/privacyAndPolicy"
                  className="text-gray-700 hover:text-blue-600"
                >
                  Privacy & Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div className="flex-1 min-w-[220px]">
            <h4 className="text-xl font-bold mb-4">Hours</h4>
            <ul className="space-y-2">
              {hours.map((element) => (
                <li
                  key={element.id}
                  className="flex justify-between text-gray-700 text-sm"
                >
                  <span>{element.day}</span>
                  <span>{element.time}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="flex-1 min-w-[230px]">
            <h4 className="text-xl font-bold mb-4">Contact</h4>
            <div className="flex items-center gap-2 mb-2 text-gray-700">
              <FaPhone /> <span>0123456789</span>
            </div>
            <div className="flex items-center gap-2 mb-2 text-gray-700">
              <MdEmail />
<span>clinic@gmail.com</span>
            </div>
            <div className="flex items-center gap-2 mb-2 text-gray-700">
              <FaLocationArrow />
              <span>Karnataka, India</span>
            </div>
          </div>
        </div>

        {/* Social Media Icons Centered */}
        <div className="flex justify-center items-center gap-6 mt-8 cursor-pointer">
          <FaFacebookSquare className="text-3xl text-gray-500 hover:text-blue-600 transition-colors duration-300" />
          <FaYoutube className="text-3xl text-gray-500 hover:text-red-600 transition-colors duration-300" />
          <FaSquareInstagram className="text-3xl text-gray-500 hover:text-pink-500 transition-colors duration-300" />
          <FaGithub className="text-3xl text-gray-500 hover:text-gray-900 transition-colors duration-300" />
        </div>
      </footer>

      {/* Copyright */}
      <p className="text-center text-gray-600 text-md py-4 border-t border-gray-300">
© 2025 Clinic — All Rights Reserved
      </p>
    </div>
  );
};

export default Footer;
