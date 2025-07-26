import React from 'react';
import { Box,  Button } from '@mui/material';
import './GoodiesSection.scss';

const GoodiesSection: React.FC = () => {
  return (
    <Box className="goodies-section">
      <Box className="goodies-table-container">
        <table className="goodies-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Target Audience</th>
              <th>Goodies</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Membership Renewal</td>
              <td>Early Renewal</td>
              <td>
                <Button variant="outlined" className="choose-button">Choose</Button>
              </td>
            </tr>
            <tr>
              <td>Membership Renewal</td>
              <td>Renewal</td>
              <td>
                <Button variant="outlined" className="choose-button">Choose</Button>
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

export default GoodiesSection;
