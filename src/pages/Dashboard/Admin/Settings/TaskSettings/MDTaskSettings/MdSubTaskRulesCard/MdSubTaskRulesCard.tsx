import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Checkbox,
  FormControlLabel,
  Button
} from '@mui/material';
import './MdSubTaskRulesCard.scss';

const MdSubTaskRulesCard: React.FC = () => {
  const [openChecked, setOpenChecked] = useState(true);
  const [inProgressChecked, setInProgressChecked] = useState(true);

  const handleOpenChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOpenChecked(event.target.checked);
  };

  const handleInProgressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInProgressChecked(event.target.checked);
  };

  return (
    <Card className="MDsub-card-container">
      <Box className="MDsub-inner-card">
        <Box className="MDsub-header">
          <Typography className="MDsub-header-title">MD Sub-task Rules</Typography>
        </Box>

        <Box className="MDsub-body">
          <Box className="MDsub-row">
            <Typography className="MDsub-row-label">Allow MD Sub-task During</Typography>
            <Box className="MDsub-row-controls">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={openChecked}
                    onChange={handleOpenChange}
                    className="MDsub-checkbox"
                  />
                }
                label="Open"
                className="MDsub-checkbox-label"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={inProgressChecked}
                    onChange={handleInProgressChange}
                    className="MDsub-checkbox"
                  />
                }
                label="In Progress"
                className="MDsub-checkbox-label"
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <Box className="MDsub-footer">
        <Button variant="contained" size="small" className="save-btn-md">
          Save
        </Button>
      </Box>
    </Card>
  );
};

export default MdSubTaskRulesCard;