import React, { useState } from 'react';
import {
    Modal,
    Box,
    Typography,
    IconButton,
    Button,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import './AddServiceTypeModal.scss';
import CustomAlert from '../../../../components/Alert/CustomAlert';

interface AddServiceTypeModalProps {
    open: boolean;
    onClose: () => void;
    onAdd: (newService: { name: string }) => void;
}

const AddServiceTypeModal: React.FC<AddServiceTypeModalProps> = ({ open, onClose }) => {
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

    const handleSubscribeClick = () => {
        showAlert("This is a sample alert!", "info");
    }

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
                        <Button variant="contained" onClick={handleSubscribeClick}>Subscribe</Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
};

export default AddServiceTypeModal;