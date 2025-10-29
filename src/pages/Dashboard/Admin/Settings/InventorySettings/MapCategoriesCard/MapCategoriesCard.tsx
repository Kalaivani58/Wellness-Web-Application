import React from 'react';
import {
  Box,
  Card,
  Divider,
  Typography,
} from '@mui/material';
import './MapCategoriesCard.scss';

const categoryMappings = [
  { category: 'T-Shirts', spec: 'Size' },
  { category: 'Protein Powders', spec: 'Unit' },
  { category: 'Water Bottles', spec: 'Volume' },
];

const MapCategoriesCard: React.FC = () => {
  return (
    <Card className="map-outer-card">
      <Box className="map-inner-box">
        <Box className="map-card-header">
          <Typography variant="h6">
            Map Product Categories to Specification Types
          </Typography>
        </Box>
        <Box className="map-card-content">
          {categoryMappings.map((mapping, index) => (
            <React.Fragment key={mapping.category}>
              <Box className="mapping-row">
                <Typography className="mapping-category">
                  {mapping.category}
                </Typography>
                <Box className="mapping-spec-button">
                  <Typography>{mapping.spec}</Typography>
                </Box>
              </Box>
              {index < categoryMappings.length - 1 && (
                <Divider className="map-divider" />
              )}
            </React.Fragment>
          ))}
        </Box>
      </Box>
    </Card>
  );
};

export default MapCategoriesCard;