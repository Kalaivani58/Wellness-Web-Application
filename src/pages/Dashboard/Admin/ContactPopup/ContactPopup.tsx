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

interface ContactPopupProps {
  open: boolean;
  onClose: () => void;
  leadId: number | null;
  onCreate: () => void;
}

const ContactPopup: React.FC<ContactPopupProps> = ({ open, onClose, leadId, onCreate }) => {
  const [tab, setTab] = useState(0);
  const [isPricingPopupOpen, setIsPricingPopupOpen] = useState(false);

  const handleCallClick = () => {
    setIsPricingPopupOpen(true);
    // onClose();
  };

  const handleSaveUpdates = () => {
    console.log("yessss");
    onClose();
    onCreate();
  }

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
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle
          sx={{ bgcolor: "#e53935", color: "#fff", fontWeight: "bold" }}
        >
          Contact
          <IconButton
            onClick={onClose}
            sx={{ position: "absolute", top: 8, right: 8, color: "#fff" }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Tabs
          value={tab}
          onChange={handleTabChange}
          centered
          TabIndicatorProps={{ style: { backgroundColor: "#999" } }} // grey line
          textColor="inherit"
          sx={{
            bgcolor: "#fff", // background white
            "& .Mui-selected": {
              color: "#e53935 !important",
              fontWeight: "bold",
            },
            "& .MuiTab-root": {
              textTransform: "none", // optional: keep labels normal case
              fontWeight: 500,
            },
          }}
        >
          <Tab label="Contacts" />
          <Tab label="Call History" />
        </Tabs>

        <DialogContent sx={{ px: 3, py: 2 }}>
          {tab === 0 && (
            <Stack
              direction="row"
              justifyContent="center"
              alignItems="center"
              spacing={4}
              sx={{ py: 4 }}
            >
              <IconButton onClick={handleCallClick} sx={{ color: "red" }}>
                <PhoneIcon fontSize="large" />
              </IconButton>
              <IconButton sx={{ color: "green" }}>
                <WhatsAppIcon fontSize="large" />
              </IconButton>
              <IconButton sx={{ color: "#FFC107" }}>
                <ChatIcon fontSize="large" />
              </IconButton>
              <IconButton sx={{ color: "#2196F3" }}>
                <EmailIcon fontSize="large" />
              </IconButton>
            </Stack>
          )}

          {tab === 1 && (
            <Box sx={{ pt: 1, maxHeight: "400px", overflowY: "auto" }}>
              {callHistory.map((call) => (
                <Box
                  key={call.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 2,
                    px: 2,
                    py: 1.5,
                    borderRadius: 2,
                    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                    transition: "all 0.2s",
                    "&:hover": {
                      boxShadow: "0 3px 8px rgba(0,0,0,0.15)",
                      backgroundColor: "#f9f9f9",
                    },
                  }}
                >
                  <Box>
                    <Typography fontWeight={600}>{call.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {call.date} • {call.time}
                    </Typography>
                  </Box>
                  <IconButton sx={{ color: "#e53935" }}>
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
