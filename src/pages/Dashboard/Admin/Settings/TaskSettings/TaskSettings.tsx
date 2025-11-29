import React from 'react';
import AdminTaskSettings from './AdminTaskSettings/AdminTaskSettings';
import MDTaskSettings from './MDTaskSettings/MDTaskSettings';

interface TaskSettingsProps {
  branchId: number;
}

const useUserRole = () => {

  return 'admin';
};

const TaskSettings: React.FC<TaskSettingsProps> = ({ branchId }) => {
  const userRole = useUserRole();

  if (userRole === 'admin') {
    return <AdminTaskSettings branchId={branchId} />;
  }

  if (userRole === 'md') {
    return <MDTaskSettings branchId={branchId} />;
  }


  return null;
};

export default TaskSettings;