import React from 'react';
import { Card, CardHeader, Box, Typography } from '@mui/material';
import { MoreVert, Star } from '@mui/icons-material';
import './EquipmentRatingsCard.scss';
import Equipment from '../../../../../../../assets/media/gif/Equipment.gif';


const equipmentData = [
  { name: 'Treadmill Pro', range: [2.2, 2.8] },
  { name: 'Dumbbell Set', range: [3.8, 4.3] },
  { name: 'Yoga Mats', range: [1.8, 2.3] },
  { name: 'Kettlebells', range: [4.1, 4.7] },
  { name: 'Resistance Bands', range: [3.5, 4.0] },
  { name: 'Elliptical Machine', range: [2.9, 3.4] },
];

const EquipmentRatingsCard: React.FC = () => {
  const yAxisLabels = [5, 4, 3, 2, 1, 0];

  return (
    <Card className="ratings-card">
      <CardHeader
        avatar={
          <Box className="icon-Equipment-action">
              <img src={Equipment} alt="Equipment icon" className="gif-Equipment-action" />
            </Box>
        }
        // action={
        //   <IconButton aria-label="settings">
        //     <MoreVert />
        //   </IconButton>
        // }
        title="Equipment Ratings Overview"
        titleTypographyProps={{ variant: 'h6', component: 'h2' }}
      />

      <Box className="chart-body-wrapper">
     
        <Box className="y-axis-and-grid-container">
          {yAxisLabels.map((label) => (
            <Box key={label} className="y-axis-label-item">
              <Typography variant="body2" className="y-axis-label-text">
                {label}
              </Typography>
              <Star className="y-axis-star-icon" />
              <Box className="grid-line" />
            </Box>
          ))}
        </Box>

     
        <Box className="scrollable-chart-container">
          <Box
            className="chart-and-x-axis-wrapper"
            style={{ width: `${equipmentData.length * 7}rem` }} // Set a dynamic width
          >
            <Box className="chart-area">
              {equipmentData.map((item, index) => {
                const [start, end] = item.range;
                const height = ((end - start) / 5) * 100;
                const bottom = (start / 5) * 100;

                return (
                  <Box key={index} className="bar-wrapper">
                    <Box className="bar-line"></Box>
                    <Box
                      className="bar"
                      style={{
                        height: `${height}%`,
                        bottom: `${bottom}%`,
                      }}
                    ></Box>
                  </Box>
                );
              })}
            </Box>

            <Box className="x-axis">
              {equipmentData.map((item, index) => (
                <Typography
                  key={index}
                  variant="body2"
                  className="x-axis-label"
                >
                  {item.name}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

export default EquipmentRatingsCard;