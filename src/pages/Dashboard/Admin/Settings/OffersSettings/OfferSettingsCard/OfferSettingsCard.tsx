import React, { useState } from "react";
import {
  Box,
  Typography,
  Switch,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Chip,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import "./OfferSettingsCard.scss";

// Define the type for content within reward cells
type RewardCellContent = {
  value: string;
  isInput?: boolean;
  isChecked?: boolean;
};

// Define the interface for a single row of service data
interface ServiceRowData {
  serviceType: string;
  onOff: boolean;
  extensions: RewardCellContent;
  discount: RewardCellContent;
  voucher: RewardCellContent;
  wallet: RewardCellContent;
  goodie: RewardCellContent;
}

// Sample data for the service settings table
const serviceData: ServiceRowData[] = [
  {
    serviceType: "Pre-Sale",
    onOff: true,
    extensions: { value: "Admin", isInput: true, isChecked: true },
    discount: { value: "Admin", isInput: true, isChecked: true },
    voucher: { value: "--", isChecked: true },
    wallet: { value: "--", isChecked: true },
    goodie: { value: "Admin", isInput: true, isChecked: true },
  },
  {
    serviceType: "Membership Renewal",
    onOff: true,
    extensions: { value: "MD", isChecked: true },
    discount: { value: "MD", isChecked: true },
    voucher: { value: "MD", isChecked: true },
    wallet: { value: "MD", isChecked: true },
    goodie: { value: "MD", isChecked: true },
  },
  {
    serviceType: "PT Session",
    onOff: true,
    extensions: { value: "MD", isChecked: true },
    discount: { value: "MD", isChecked: true },
    voucher: { value: "MD", isChecked: true },
    wallet: { value: "MD", isChecked: true },
    goodie: { value: "MD", isChecked: true },
  },
  {
    serviceType: "PT Renewal",
    onOff: true,
    extensions: { value: "MD", isInput: true, isChecked: true },
    discount: { value: "MD", isInput: true, isChecked: true },
    voucher: { value: "MD", isChecked: true },
    wallet: { value: "MD", isChecked: true },
    goodie: { value: "MD", isChecked: true },
  },
  {
    serviceType: "Classes",
    onOff: true,
    extensions: { value: "Admin", isInput: true, isChecked: true },
    discount: { value: "Admin", isInput: true, isChecked: true },
    voucher: { value: "Admin", isInput: true, isChecked: true },
    wallet: { value: "Admin", isInput: true, isChecked: true },
    goodie: { value: "Admin", isInput: true, isChecked: true },
  },
  {
    serviceType: "Campaign",
    onOff: true,
    extensions: { value: "Admin", isInput: true, isChecked: true },
    discount: { value: "Admin", isInput: true, isChecked: true },
    voucher: { value: "Admin", isInput: true, isChecked: true },
    wallet: { value: "--", isChecked: true },
    goodie: { value: "Admin", isInput: true, isChecked: true },
  },
  {
    serviceType: "Referral",
    onOff: true,
    extensions: { value: "--", isChecked: true },
    discount: { value: "--", isChecked: true },
    voucher: { value: "Admin", isChecked: true },
    wallet: { value: "Admin", isChecked: true },
    goodie: { value: "--", isChecked: true },
  },
  {
    serviceType: "Feedback",
    onOff: true,
    extensions: { value: "--", isChecked: true },
    discount: { value: "--", isChecked: true },
    voucher: { value: "Admin", isChecked: true },
    wallet: { value: "Admin", isChecked: true },
    goodie: { value: "--", isChecked: true },
  },
  {
    serviceType: "Survey",
    onOff: true,
    extensions: { value: "--", isChecked: true },
    discount: { value: "--", isChecked: true },
    voucher: { value: "--", isChecked: true },
    wallet: { value: "Admin", isChecked: true },
    goodie: { value: "--", isChecked: true },
  },
];

const OfferSettingsCard: React.FC = () => {
  
  const [openDialog, setOpenDialog] = useState(false);

  const [serviceType, setServiceType] = useState("");

  const [manualServiceType, setManualServiceType] = useState("");

  const handleDialogOpen = () => setOpenDialog(true);

  const handleDialogClose = () => setOpenDialog(false);


  const renderRewardCell = (content: RewardCellContent) => (
    <Box className="reward-cell-wrapper">
      {content.isChecked && <CheckIcon className="check-icon" />}
      <Box className="value-display-box">
     
        {content.isInput ? (
          <TextField
            variant="standard"
            size="small"
            defaultValue={content.value}
            className="reward-input"
            InputProps={{ disableUnderline: true }} // Remove underline for a cleaner look
          />
        ) : (
          <Typography className="reward-text">{content.value}</Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Box className="offers-settings">
      <Box className="settings-card">
        <Box className="inner-settings-card">
          {/* Table Header */}
          <Box className="table-header">
            <Typography className="service-type-header">Service Type</Typography>
            <Typography className="on-off-header">On / Off</Typography>
            <Typography className="reward-column-header">Extensions</Typography>
            <Typography className="reward-column-header">Discount</Typography>
            <Typography className="reward-column-header">Voucher</Typography>
            <Typography className="reward-column-header">Wallet</Typography>
            <Typography className="reward-column-header">Goodie</Typography>
          </Box>

 
          {serviceData.map((row, index) => (
            <Box key={index} className="table-row">
              <Typography className="service-type">{row.serviceType}</Typography>
              <Box className="on-off">
                <Switch color="success" defaultChecked={row.onOff} />
              </Box>
              {renderRewardCell(row.extensions)}
              {renderRewardCell(row.discount)}
              {renderRewardCell(row.voucher)}
              {renderRewardCell(row.wallet)}
              {renderRewardCell(row.goodie)}
            </Box>
          ))}
        </Box>


        <Box className="add-button-container">
          <Button variant="contained" color="success" size="small" className="add-btn" onClick={handleDialogOpen}>
            Add +
          </Button>
        </Box>
      </Box>

    
      <Dialog open={openDialog} onClose={handleDialogClose}  className="custom-dialog">
        <DialogTitle className="dialog-title">Service Type</DialogTitle>
        <DialogContent className="dialog-content">
  
          <FormControl fullWidth margin="dense" className="dropdown-control">
            <InputLabel>Select Service Type</InputLabel>
            <Select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value as string)}
              label="Select Service Type"
         
           
            >
              <MenuItem value="Pre-Sale">Pre-Sale</MenuItem>
              <MenuItem value="Membership Renewal">Membership Renewal</MenuItem>
              <MenuItem value="PT Session">PT Session</MenuItem>
              <MenuItem value="Campaign">Campaign</MenuItem>
            </Select>
          </FormControl>

          <Typography className="or-divider">or</Typography>

         
          <TextField
            fullWidth
            margin="dense"
            variant="outlined"
            label="Enter Service Type"
            value={manualServiceType}
            onChange={(e) => setManualServiceType(e.target.value)}
            className="manual-service-input"
          />

          <Typography className="who-can-create">Who can create</Typography>
        
          <Box className="chip-container">
            <Chip label="Extensions +" variant="outlined" />
            <Chip label="Discount +" variant="outlined" />
            <Chip label="Voucher +" variant="outlined" />
            <Chip label="Wallet +" variant="outlined" />
            <Chip label="Goodie +" variant="outlined" />
          </Box>
        </DialogContent>
        <DialogActions className="dialog-actions">
          {/* Add button inside the dialog */}
          <Button onClick={handleDialogClose} variant="contained" color="success">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OfferSettingsCard;
