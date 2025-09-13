import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  Switch,
  Box,
  Button,
  Divider,
  Modal,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import './ServiceTypeCard.scss';

const initialServices = [
  { id: 1, name: 'Pre-Sale', enabled: true },
  { id: 2, name: 'Membership', enabled: true },
  { id: 3, name: 'Membership Renewal', enabled: true },
  { id: 4, name: 'PT Session', enabled: true },
  { id: 5, name: 'PT Renewal', enabled: true },
  { id: 6, name: 'Classes', enabled: true },
  { id: 7, name: 'Engagement Session', enabled: true },
  { id: 8, name: 'Survey', enabled: true },
  { id: 9, name: 'Feedback', enabled: true },
  { id: 10, name: 'Offers', enabled: true },
  { id: 11, name: 'Inventory', enabled: true },
  { id: 12, name: 'Audit', enabled: true },
  { id: 13, name: 'Task Management', enabled: true },
];

const ServiceTypeCard = () => {
  const [services, setServices] = useState(initialServices);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleToggle = (serviceId: number) => {
    setServices(
      services.map((service) =>
        service.id === serviceId
          ? { ...service, enabled: !service.enabled }
          : service
      )
    );
  };

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  return (
    <>
      <Card className="service-outer-card-container">
        <Card className="service-type-inner-card">
          <Box className="service-card-header">
            <Typography variant="h6" className="header-title">
              Service Type
            </Typography>
            <Typography variant="body1" className="header-toggle-label">
              On / Off
            </Typography>
          </Box>

  
          <CardContent className="service-card-content">
            <List disablePadding>
              {services.map((service, index) => (
                <React.Fragment key={service.id}>
                  <ListItem className="service-list-item">
                    <ListItemText primary={service.name} />
                    <Switch
                      checked={service.enabled}
                      onChange={() => handleToggle(service.id)}
                      focusVisibleClassName=".Mui-focusVisible"
                      disableRipple
                      classes={{
                        root: 'custom-switch-root',
                        switchBase: 'custom-switch-base',
                        thumb: 'custom-switch-thumb',
                        track: 'custom-switch-track',
                        checked: 'Mui-checked',
                      }}
                    />
                  </ListItem>
                  {index < services.length - 1 && <Divider component="li" />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>


        <Box className="service-card-footer">
          <Button
            variant="contained"
            className="add-button"
            startIcon={<AddIcon />}
            onClick={handleOpenModal}
          >
            Add
          </Button>
        </Box>
      </Card>


      <Modal
        open={isModalOpen}
        onClose={handleCloseModal}
        aria-labelledby="subscription-modal-title"
        className="subscription-modal"
      >
        <Box className="modal-content">
          <IconButton
            aria-label="close"
            onClick={handleCloseModal}
            className="close-button"
          >
            <CloseIcon />
          </IconButton>
          <Typography id="subscription-modal-title" variant="h6">
            Please subscribe to add new Services
          </Typography>
        </Box>
      </Modal>
    </>
  );
};

export default ServiceTypeCard;