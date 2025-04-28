import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Tabs,
  Tab,
  Box,
  IconButton,
  Typography,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PhoneIcon from "@mui/icons-material/Phone";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import EmailIcon from "@mui/icons-material/Email";
import ChatIcon from "@mui/icons-material/Chat";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import OnCallDetails from "../OnCallDetails/OnCallDetails";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import "./ContactPopup.scss";

interface ContactPopupProps {
  open: boolean;
  onClose: () => void;
  leadId: number | null;
  leadName?: string;
  onCreate: () => void;
}

const ContactPopup: React.FC<ContactPopupProps> = ({
  open,
  onClose,
  leadId,
  onCreate,
  leadName,
}) => {
  const [tab, setTab] = useState(0);
  const [isPricingPopupOpen, setIsPricingPopupOpen] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleCallClick = () => {
    setIsPricingPopupOpen(true);
  };

  const handleSaveUpdates = () => {
    onClose();
    onCreate();
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };

  const callHistory = [
    { id: 1, name: "Recording 1", date: "2024-04-05", time: "10:30 AM" },
    { id: 2, name: "Recording 2", date: "2024-04-07", time: "2:15 PM" },
    { id: 3, name: "Recording 3", date: "2024-04-08", time: "5:45 PM" },
    { id: 4, name: "Recording 4", date: "2024-04-09", time: "9:00 AM" },
    { id: 5, name: "Recording 5", date: "2024-04-10", time: "11:15 AM" },
    { id: 6, name: "Recording 6", date: "2024-04-11", time: "1:30 PM" },
    { id: 7, name: "Recording 7", date: "2024-04-12", time: "3:45 PM" },
    { id: 8, name: "Recording 8", date: "2024-04-13", time: "5:00 PM" },
    { id: 9, name: "Recording 9", date: "2024-04-14", time: "7:30 PM" },
    { id: 10, name: "Recording 10", date: "2024-04-15", time: "9:45 AM" },
    { id: 11, name: "Recording 11", date: "2024-04-16", time: "2:00 PM" },
    { id: 12, name: "Recording 12", date: "2024-04-17", time: "4:15 PM" },
    { id: 13, name: "Recording 13", date: "2024-04-18", time: "6:00 PM" },
  ];

  return (
    <Box>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="sm"
        className="contact-dialog"
      >
        <DialogTitle>
          {leadName}
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Tabs
          value={tab}
          onChange={handleTabChange}
          centered
          TabIndicatorProps={{ style: { backgroundColor: "#999" } }}
          textColor="inherit"
          // sx={{
          //   bgcolor: "#fff",
          //   "& .Mui-selected": {
          //     color: "#e53935 !important",
          //     fontWeight: "bold",
          //   },
          //   "& .MuiTab-root": {
          //     textTransform: "none",
          //     fontWeight: 500,
          //   },
          // }}
        >
          <Tab label="Contact" />
          <Tab label="Call History" />
        </Tabs>

        <DialogContent sx={{ px: 3, py: 2 }}>
          {tab === 0 && (
            <Stack className="contact-icons">
              <IconButton onClick={handleCallClick} className="call">
                <PhoneIcon fontSize="large" />
              </IconButton>
              <IconButton className="whatsapp">
                <WhatsAppIcon fontSize="large" />
              </IconButton>
              <IconButton className="chat">
                <ChatIcon fontSize="large" />
              </IconButton>
              <IconButton className="email">
                <EmailIcon fontSize="large" />
              </IconButton>
            </Stack>
          )}

          {tab === 1 && (
            <Box className="call-history">
              {callHistory.map((call) => (
                <Box key={call.id} className="call-entry">
                  <Box>
                    <Typography fontWeight={600}>{call.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {call.date} • {call.time}
                    </Typography>
                  </Box>
                  <IconButton>
                    <PlayArrowIcon />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {isPricingPopupOpen && (
        <OnCallDetails
          open={isPricingPopupOpen}
          onClose={() => setIsPricingPopupOpen(false)}
          leadId={leadId}
          onCreate={handleSaveUpdates}
        />
      )}
    </Box>
  );
};

export default ContactPopup;
