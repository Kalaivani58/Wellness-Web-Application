
import React from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
} from '@mui/material';
import './WalletPointsSection.scss';

const WalletPointsSection: React.FC = () => {
  const rows = [
    { service: 'Membership Renewal', audience: 'Early Renewal', points: 100 },
    { service: 'Membership Renewal', audience: 'Renewal', points: 100 },
  ];

  return (
    <Box className="wallet-points-card">
      <TableContainer component={Paper} className="wallet-table-container">
        <Table className="wallet-table">
          <TableHead>
            <TableRow>
              <TableCell>Service</TableCell>
              <TableCell>Target Audience</TableCell>
              <TableCell align="right">Wallet Points</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, idx) => (
              <TableRow key={idx}>
                <TableCell>{row.service}</TableCell>
                <TableCell>{row.audience}</TableCell>
                <TableCell align="right">{row.points}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box className="wallet-next-btn-container">
        <Button className="wallet-next-btn" variant="contained" endIcon={<span>→</span>}>
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default WalletPointsSection;
