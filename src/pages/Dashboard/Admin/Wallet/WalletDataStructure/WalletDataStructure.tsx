import React from 'react';
import Box from '@mui/material/Box'
import WalletHistory from './WalletHistory/WalletHistory';

interface WalletDataStructureProps{
  branchId : Number
}

const WalletDataStructure: React.FC<WalletDataStructureProps> = ({branchId}) => {
  return (
    <Box>
     <WalletHistory branchId={branchId}/>
    </Box>
  );
};

export default WalletDataStructure;
