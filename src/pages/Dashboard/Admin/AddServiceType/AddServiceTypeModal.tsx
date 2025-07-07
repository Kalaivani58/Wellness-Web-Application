import React, { useState } from 'react';
import {
    Modal,
    Box,
    Typography,
    IconButton,
    FormControl,
    Select,
    MenuItem,
    TextField,
    Button,
    SelectChangeEvent,
    FormHelperText
} from '@mui/material';
import { Close, Add } from '@mui/icons-material';
import './AddServiceTypeModal.scss';
import { apiPost } from '../../../../services/ApiServices';
import * as API from '../../../../constants/api';
import CustomAlert from '../../../../components/Alert/CustomAlert';


// Mock data for existing service types that can be selected
const existingServiceTypes = [
    { id: 8, name: "Nutrition Plan" },
    { id: 9, name: "Wellness Check" },
];

interface AddServiceTypeModalProps {
    open: boolean;
    onClose: () => void;
    onAdd: (newService: { name: string }) => void;
    // branchId: number;
}

const AddServiceTypeModal: React.FC<AddServiceTypeModalProps> = ({ open, onClose, onAdd}) => {
    const [selectedService, setSelectedService] = useState('');
    const [newService, setNewService] = useState('');
    const [isDeselecting, setIsDeselecting] = useState(false);
    const [errors, setErrors] = useState<{ service?: string }>({});

    // Alert state
    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

    const showAlert = (
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    };

    const resetForm = () => {
        setSelectedService('');
        setNewService('');
        setErrors({});
    };

    const validate = () => {
        let tempErrors: { service?: string } = {};
        if (!selectedService && !newService.trim()) {
            tempErrors.service = "Please select or enter a service type.";
        }
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleAdd = () => {
        if (validate()) {
            const serviceToAdd = newService.trim() || selectedService;
            // NOTE: Using a placeholder API endpoint. Replace with the correct one.
            // apiPost(API.CREATE_SERVICE_TYPE, { // Replace with your actual API endpoint
            //     name: serviceToAdd,
            //     branchId: branchId,
            // })
            //     .then((data) => {
            //         if (data.status.code === 1000) {
            //             showAlert("Service type added successfully!", "success");
            //             resetForm();
            //             onAdd(); // Trigger refresh on the parent component
            //             onClose();
            //         } else {
            //             showAlert(data.status.message || "An unexpected error occurred.", "error");
            //         }
            //     })
            //     .catch(() => {
            //         showAlert("Failed to add service type. Please try again.", "error");
            //     });
            showAlert("Service type added successfully!", "success");
            resetForm();
            onAdd({ name: serviceToAdd });
            onClose();
        }
    };

    const handleSelectChange = (event: SelectChangeEvent<string>) => {
        const { value } = event.target;
        if (!isDeselecting) {
            setSelectedService(value);
            if (value) {
                setNewService('');
                setErrors({});
            }
        }
    };

    const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setNewService(event.target.value);
        setSelectedService('');
        setErrors({});
    };

    return (
        <Box>
            <CustomAlert
                message={alertMessage}
                severity={alertSeverity}
                isVisible={isAlertVisible}
                onClose={() => setIsAlertVisible(false)}
            />
            <Modal open={open} onClose={onClose} className="add-service-type-modal-container">
                <Box className="modal-content">
                    <Box className="modal-header">
                        <IconButton onClick={onClose} className="close-button">
                            <Close />
                        </IconButton>
                    </Box>
                    <Box className="modal-body">
                        <Typography variant="h6" className="modal-description">
                            Please subscribe to add new Services
                        </Typography>
                    </Box>

                    {/* <FormControl fullWidth disabled={newService.length > 0} error={!!errors.service}>
                        <Select
                            displayEmpty
                            value={selectedService}
                            onChange={handleSelectChange}
                            onClose={() => {
                                if (isDeselecting) {
                                    setSelectedService('');
                                    setIsDeselecting(false);
                                }
                            }}
                            renderValue={(selected) => {
                                if (!selected) {
                                    return <Typography sx={{ color: '#a9a9a9' }}>Select Service Type</Typography>;
                                }
                                return selected;
                            }}
                        >
                            {existingServiceTypes.map((service) => (
                                <MenuItem
                                    key={service.id}
                                    value={service.name}
                                    onMouseDown={() => {
                                        if (selectedService === service.name) {
                                            setIsDeselecting(true);
                                        }
                                    }}
                                >
                                    {service.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Typography className="or-divider">or</Typography>

                    <TextField
                        fullWidth
                        placeholder="Enter Service Type"
                        value={newService}
                        onChange={handleTextChange}
                        disabled={selectedService.length > 0}
                        error={!!errors.service}
                        helperText={errors.service}
                    />

                    <Box className="modal-actions">
                        <Button
                            variant="contained"
                            className="add-button"
                            onClick={handleAdd}
                            startIcon={<Add />}
                        >
                            Add
                        </Button>
                    </Box> */}
                </Box>
            </Modal>
        </Box>
    );
};

export default AddServiceTypeModal;