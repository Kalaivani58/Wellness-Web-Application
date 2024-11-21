import React from 'react';
import { Box, Typography, Container, AppBar, Toolbar } from '@mui/material';

const TrainerDashboard: React.FC = () => {
  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Trainer Dashboard
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ marginTop: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Welcome to the Trainer Dashboard
        </Typography>
        <Typography variant="body1" align="center">
          This is where you can manage your training sessions, view schedules, and interact with your clients.
        </Typography>
      </Container>
    </Box>
  );
};

export default TrainerDashboard;
