import React from 'react';
import Admin from './Admin/Admin';
import MD from './MD/MD';



const useUserRole = () => {

  return 'md';
};

const EngagementSettings:React.FC = () => {
  const userRole = useUserRole();

  if (userRole === 'admin') {
    return <Admin />;
  }

  if (userRole === 'md') {
    return <MD />;
  }


  return null;
};

export default EngagementSettings;