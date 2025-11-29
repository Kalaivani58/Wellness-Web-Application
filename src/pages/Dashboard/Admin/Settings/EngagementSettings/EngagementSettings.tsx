import React from 'react';
import Admin from './Admin/Admin';
import MD from './MD/MD';



const useUserRole = () => {

  return 'admin';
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