import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Switch,
  Button,
  Dialog,
  Select,
  MenuItem,
  Tooltip,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CloseIcon from "@mui/icons-material/Close";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import { useUserContext } from "../../../../../../context/UserContext";
import "./OfferSettingsCard.scss";

interface OfferSettingsCardProps {
  branchId: number;
}

type RewardCellContent = {
  value: string;
  isChecked?: boolean;
  onChange?: (newValue: string) => void;
};

const OfferSettingsCard: React.FC<OfferSettingsCardProps> = ({ branchId }) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [serviceTypes, setServiceTypes] = useState<any[]>([]);
  const { userRole } = useUserContext();
  const handleDialogOpen = () => setOpenDialog(true);
  const handleDialogClose = () => setOpenDialog(false);
  const offerTypes = ["Extensions", "Discount", "Voucher", "Wallet", "Goodie"];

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

  const renderRewardCell = (
    content: RewardCellContent,
    userRole: string | undefined
  ) => (
    <Box className="reward-cell-wrapper">
      <Tooltip
        title={userRole !== "md" ? "Only MD can update this value" : ""}
        disableHoverListener={userRole === "md"}
        placement="top"
        arrow
      >
        <Box
          className={`checkbox-wrapper ${
            content.isChecked ? "checked" : "unchecked"
          }`}
        >
          {content.isChecked ? (
            <CheckIcon className="checkbox-inner-icon" />
          ) : (
            <CheckBoxOutlineBlankIcon className="checkbox-inner-icon" />
          )}
        </Box>
      </Tooltip>

      <Box className="value-display-box">
        {userRole === "md" ? (
          <Select
            value={content.value || ""}
            onChange={(e) => content.onChange?.(e.target.value)}
            variant="standard"
            className="reward-dropdown"
          >
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="md">MD</MenuItem>
          </Select>
        ) : (
          <Typography className="reward-text">
            {content.value ? content.value.toUpperCase() : "---"}
          </Typography>
        )}
      </Box>
    </Box>
  );

  const getServiceTypes = (branchId: number) => {
    const url = API.get_service_types_api(branchId, "offer");

    apiGet(url)
      .then((response) => {
        if (response?.status?.code === 1000) {
          setServiceTypes(response.data);
        } else {
          showAlert(
            response?.status?.message || "Failed to fetch service types",
            "error"
          );
        }
      })
      .catch((err) => {
        showAlert(`Error fetching service types:${err.message}`, "error");
        setServiceTypes([]);
      });
  };

  useEffect(() => {
    if (branchId) {
      getServiceTypes(branchId);
    }
  }, [branchId, userRole]);

  return (
    <Box className="offers-settings">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="settings-card">
        <Box className="inner-settings-card">
          <Box className="table-header">
            <Typography className="service-type-header">
              Service Type
            </Typography>
            <Typography className="on-off-header">On / Off</Typography>
            {offerTypes.map((type, index) => (
              <Typography key={index} className="reward-column-header">
                {type}
              </Typography>
            ))}
          </Box>

          <Box className="table-body-scroll">
            {serviceTypes.map((row, index) => (
              <Box key={index} className="table-row">
                <Typography className="service-type">{row.name}</Typography>
                <Box className="on-off">
                  <Tooltip
                    title={
                      userRole !== "md" ? "Only MD can toggle this switch" : ""
                    }
                    disableHoverListener={userRole === "md"}
                    placement="top"
                    arrow
                  >
                    <span>
                      {" "}
                      <Switch
                        defaultChecked={row.isActive}
                        disabled={userRole !== "md"}
                      />
                    </span>
                  </Tooltip>
                </Box>

                {renderRewardCell(
                  {
                    isChecked: row.extensionRole !== null,
                    value: row.extensionRole,
                  },
                  userRole
                )}
                {renderRewardCell(
                  {
                    isChecked: row.discountRole !== null,
                    value: row.discountRole,
                  },
                  userRole
                )}
                {renderRewardCell(
                  {
                    isChecked: row.voucherRole !== null,
                    value: row.voucherRole,
                  },
                  userRole
                )}
                {renderRewardCell(
                  {
                    isChecked: row.walletRole !== null,
                    value: row.walletRole,
                  },
                  userRole
                )}
                {renderRewardCell(
                  {
                    isChecked: row.goodieRole !== null,
                    value: row.goodieRole,
                  },
                  userRole
                )}
              </Box>
            ))}
          </Box>
        </Box>

        <Box className="add-button-container">
          <Button
            variant="contained"
            color="success"
            size="small"
            className="add-btn"
            onClick={handleDialogOpen}
          >
            Add +
          </Button>
        </Box>
      </Box>

      <Dialog
        open={openDialog}
        onClose={handleDialogClose}
        className="custom-dialog"
      >
        <Box className="dialog-header">
          <Button onClick={handleDialogClose} className="dialog-close-button">
            <CloseIcon />
          </Button>
        </Box>

        <Box className="dialog-content-box">
          <Typography className="dialog-message">
            Please subscribe to add more
          </Typography>
        </Box>
      </Dialog>
    </Box>
  );
};

export default OfferSettingsCard;
