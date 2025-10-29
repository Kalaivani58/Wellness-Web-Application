import React, { useState } from 'react';
import {
  Box,
  Card,
  Checkbox,
  Divider,
  FormControlLabel,
  Grid,
  Typography,
} from '@mui/material';
import './SpecificationTypesCard.scss';

interface SpecState {
  size: { [key: string]: boolean };
  unit: { [key: string]: boolean };
  volume: { [key: string]: boolean };
}

const SpecificationTypesCard: React.FC = () => {
  const [specState, setSpecState] = useState<SpecState>({
    size: { S: true, M: true, L: true, XL: true },
    unit: { '500g': true, '1kg': true, '2kg': false, '3kg': false },
    volume: { '500ml': true, '1L': true, '2L': false, '3L': false },
  });

  const handleCheckboxChange = (
    category: keyof SpecState,
    option: string
  ) => {
    setSpecState((prevState) => ({
      ...prevState,
      [category]: {
        ...prevState[category],
        [option]: !prevState[category][option],
      },
    }));
  };

  const renderSpecRow = (
    label: string,
    category: keyof SpecState,
    options: { [key: string]: boolean }
  ) => (
    <Box className="spec-row">
      <Typography component="div" className="spec-label">
        {label}
      </Typography>
      <Box className="spec-options-container">
        <Grid container>
          {Object.keys(options).map((option) => (
            <Grid item xs={6} key={option}>
              <FormControlLabel
                control={
                  <Checkbox
                    className="custom-checkbox"
                    checked={options[option]}
                    onChange={() => handleCheckboxChange(category, option)}
                  />
                }
                label={option}
              />
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );

  return (
    <Card className="spec-outer-card">
      <Box className="spec-inner-box">
        <Box className="spec-card-header">
          <Typography variant="h6" className="spec-header-title">Define Specification Types</Typography>
        </Box>
        <Box className="spec-card-content">
          {renderSpecRow('Size', 'size', specState.size)}
          <Divider className="spec-divider" />
          {renderSpecRow('Unit', 'unit', specState.unit)}
          <Divider className="spec-divider" />
          {renderSpecRow('Volume', 'volume', specState.volume)}
        </Box>
      </Box>
    </Card>
  );
};

export default SpecificationTypesCard;