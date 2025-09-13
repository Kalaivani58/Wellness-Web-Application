import React from 'react';
import { Box, Card, CardContent, Typography, IconButton } from '@mui/material';
import { MoreVert, ViewList } from '@mui/icons-material';
import './MostIssuedItemsCard.scss';


const mostIssuedItemsData = [
  { name: 'Gym Shaker Bottle', value: 85 },
  { name: '₹200 Voucher', value: 60 },
  { name: 'Gym T-Shirt', value: 40 },
  { name: '₹100 Class Voucher', value: 80 },
  { name: 'Protein Bar', value: 95 },
  { name: 'Yoga Mat', value: 55 },
  { name: 'Water Bottle', value: 70 },
  

];

const MostIssuedItemsCard: React.FC = () => {
  const maxValue = 100;
  const gridLabels = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  return (
    <Card className="most-issued-card">
      <CardContent>
        <Box className="card-header">
          <Box className="title-container">
            <ViewList className="title-icon" />
            <Typography variant="h6" className="card-title">
              Most Issued Items
            </Typography>
          </Box>
          <IconButton aria-label="settings" className="options-icon">
            <MoreVert />
          </IconButton>
        </Box>

        <Box className="chart-container">
          <Box className="chart-body">
   
            <Box className="chart-grid-lines-container">
              {gridLabels.map((_, index) => (
                <Box key={index} className="grid-line" />
              ))}
            </Box>
            
 
            {mostIssuedItemsData.map((item, index) => (
              <Box key={index} className="chart-item">
                <Typography className="item-name">{item.name}</Typography>
                <Box className="chart-bar-container">
                  <Box
                    className="chart-bar"
                    style={{ width: `${(item.value / maxValue) * 100}%` }}
                  />
                </Box>
              </Box>
            ))}
          </Box>


          <Box className="chart-axis">
            <Box /> 
            <Box className="axis-labels-wrapper">
              {gridLabels.map((label, index) => (
                <Typography key={index} className="axis-label">
                  {label}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default MostIssuedItemsCard;