import React from 'react';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import './VoucherSection.scss';

const voucherOptions = [
  'WELCOME10',
  'PTFLEX50',
  'WALBONUS100',
  'EARLYBIRD25',
  'GYMFESTJUN'
];

const VoucherSection: React.FC = () => {
  return (
    <Box className="voucher-section">
      <Box className="voucher-table-container">
        <table className="voucher-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Target Audience</th>
              <th>Voucher</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Membership Renewal</td>
              <td>Early Renewal</td>
              <td>
                <FormControl size="small" fullWidth>
                  <InputLabel>Select</InputLabel>
                  <Select defaultValue="" label="Select">
                    <MenuItem value="">Select</MenuItem>
                    {voucherOptions.map((voucher) => (
                      <MenuItem key={voucher} value={voucher}>
                        {voucher}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </td>
            </tr>
            <tr>
              <td>Membership Renewal</td>
              <td>Renewal</td>
              <td>
                <FormControl size="small" fullWidth>
                  <InputLabel>Select</InputLabel>
                  <Select defaultValue="" label="Select">
                    <MenuItem value="">Select</MenuItem>
                    {voucherOptions.map((voucher) => (
                      <MenuItem key={voucher} value={voucher}>
                        {voucher}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </td>
            </tr>
          </tbody>
        </table>
      </Box>

      <Box className="next-button-wrapper">
        <button className="next-button">Next →</button>
      </Box>
    </Box>
  );
};

export default VoucherSection;
