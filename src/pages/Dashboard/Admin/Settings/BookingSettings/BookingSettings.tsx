import React from 'react';
import './BookingSettings.scss';
import AdminBooking from './AdminBooking/AdminBooking';
import MDBooking from './MDBooking/MDBooking';


const useUserRole = () => {

  return 'md'; 
};

const BookingSettings: React.FC = () => {
  const userRole = useUserRole();

  if (userRole === 'admin') {
    return <AdminBooking />;
  }

  if (userRole === 'md') {
    return <MDBooking />;
  }

  return null;
}

export default BookingSettings;