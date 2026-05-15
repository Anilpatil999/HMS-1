import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { Context } from '../main';

const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, isDoctorAuth, isPatientAuth, isPharmacistAuth } = useContext(Context);

  // Check authentication based on role
  const isAuth = () => {
    switch (role) {
      case 'Patient':
        return isPatientAuth;
      case 'Doctor':
        return isDoctorAuth;
      case 'Pharmacist':
        return isPharmacistAuth;
      case 'Admin':
        return isAuthenticated; // Assuming admin uses isAuthenticated
      default:
        return false;
    }
  };

  if (!isAuth()) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default ProtectedRoute;
