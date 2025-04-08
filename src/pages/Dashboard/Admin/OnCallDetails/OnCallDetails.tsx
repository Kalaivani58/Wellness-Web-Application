import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  IconButton,
  Box,
  Checkbox,
  TextField,
  FormControlLabel,
  Switch,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckIcon from "@mui/icons-material/Check";
import "./OnCallDetails.scss";

interface OnCallDetailsProps {
  open: boolean;
  onClose: () => void;
}

const OnCallDetails: React.FC<OnCallDetailsProps> = ({ open, onClose }) => {
  return (
    <Box>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" className="popup-container"> 
        {/* Dialog Header */}
        <DialogTitle className="header">
          <Typography className="title">Nithish</Typography>
          <Button className="status">Consideration Stage</Button>
          <IconButton className="closeBtn" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        {/* Dialog Content */}
        <DialogContent className="content">
          <Box className="columns">
            {/* Funnel Stage Checklist */}
            <Box className="checklist">
              <Typography variant="h6">Funnel Stage Checklist</Typography>
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Confirm Interest"
              />
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Discuss Offers & Goodies"
              />
              <FormControlLabel
                control={<Checkbox />}
                label="Handle Negotiation"
              />
            </Box>

            {/* Pricing Details */}
            <Box className="pricing">
              <Typography variant="h6">Pricing Details</Typography>
              <Typography>Standard: $1,999</Typography>
              <Typography className="previousPrice">
                Previously Discussed: $1,799
              </Typography>
              <Typography className="specialPrice">
                Today's Special: $1,599
              </Typography>

              <Typography variant="h6">Included Goodies</Typography>
              <Typography>🎁 Free backpack</Typography>
            </Box>
          </Box>

          {/* Follow-up Date and Time */}
          <Box className="followup">
            <TextField
              size="small"
              type="date"
              label="Next Follow-up Date"
              InputProps={{ startAdornment: <CalendarTodayIcon /> }}
            />
            <TextField
              size="small"
              type="time"
              label="Time"
              InputProps={{ startAdornment: <AccessTimeIcon /> }}
            />
          </Box>

          {/* Trial Class Toggle */}
          <Box className="trial">
            <Typography>Trial Class:</Typography>
            <Switch defaultChecked />
            <Typography>Yes</Typography>
          </Box>

          {/* Action Buttons */}
          <Box className="actions">
            <Button variant="outlined" color="error">
              Reinstate Offer
            </Button>
            <Button variant="outlined" color="error">
              Mark as Lost
            </Button>
            <Button variant="outlined" color="error">
              Move to next stage
            </Button>
            <Button variant="contained" className="acceptBtn">
              <CheckIcon /> Offer Accepted
            </Button>
          </Box>
        </DialogContent>

        {/* Dialog Footer */}
        <DialogActions>
          <Button className="saveBtn" variant="contained" color="error">
            Save Updates
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OnCallDetails;
