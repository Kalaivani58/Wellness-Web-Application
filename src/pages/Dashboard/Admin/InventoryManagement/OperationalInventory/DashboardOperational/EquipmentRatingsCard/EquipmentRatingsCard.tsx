import React from 'react';
import { Card, CardHeader, IconButton, Box, Typography } from '@mui/material';
import { MoreVert, Star, ListAlt } from '@mui/icons-material';
import './EquipmentRatingsCard.scss';

const equipmentData = [
  { name: 'Treadmill Pro', range: [2.2, 2.8] },
  { name: 'Dumbbell Set', range: [3.8, 4.3] },
  { name: 'Yoga Mats', range: [1.8, 2.3] },
];

const EquipmentRatingsCard: React.FC = () => {
  const yAxisLabels = [5, 4, 3, 2, 1, 0];

  return (
    <Card className="ratings-card">
      <CardHeader
        avatar={
          <Box className="header-icon-container">
            <ListAlt />
          </Box>
        }
        action={
          <IconButton aria-label="settings">
            <MoreVert />
          </IconButton>
        }
        title="Equipment Ratings Overview"
        titleTypographyProps={{ variant: 'h6', component: 'h2' }}
      />

      <Box className="chart-container">

        <Box className="y-axis">
          {yAxisLabels.map((label) => (
            <Box key={label} className="y-axis-label-item">
              <Typography variant="body2" className="y-axis-label-text">
                {label}
              </Typography>
              <Star className="y-axis-star-icon" />
            </Box>
          ))}
        </Box>


        <Box className="chart-area">
          {yAxisLabels.map((label) => (
            <Box
              key={`grid-${label}`}
              className="grid-line"
              style={{ bottom: `${(label / 5) * 100}%` }}
            ></Box>
          ))}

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
      </Box>

      <Box className="x-axis">
        {equipmentData.map((item, index) => (
          <Typography key={index} variant="body2" className="x-axis-label">
            {item.name}
          </Typography>
        ))}
      </Box>
    </Card>
  );
};

export default EquipmentRatingsCard;
