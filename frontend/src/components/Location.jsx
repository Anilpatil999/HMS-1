import React from "react";
import { Link } from "react-router-dom";

const Location = () => {
  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden shadow-lg">
  <iframe
    title="Vidy nagar Hubballi Location"
    src="https://maps.google.com/maps?width=100%25&height=600&hl=en&q=Vidhyanagar%20Hubballi+(Hospital%20Management%20System)&t=&z=14&ie=UTF8&iwloc=B&output=embed"
    width="100%"
    height="600"
    style={{ border: 0 }}
    allowFullScreen=""
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
  ></iframe>
</div>
  );
};

export default Location;
