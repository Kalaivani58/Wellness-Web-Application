import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Button,
  TextField,
} from "@mui/material";
import "./PrePaymentSettings.scss";
import AddNewFunnelStage from "../../AddNewFunnelStage/AddNewFunnelStage";
import AddNewGoody from "../../AddNewGoody/AddNewGoody";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import CustomAlert from "../../../../../components/Alert/CustomAlert";

interface Checklist {
  id: number;
  itemName: string;
}

interface FunnelStage {
  id: number;
  name: string;
  isActive: boolean;
  position: number;
  branchId: number;
  checklists: Checklist[];
}

interface Goody {
  id: number;
  goodyName: string;
  isActive: boolean;
  createdBy: string;
}

// const funnelStages = [
//   { name: "Awareness", active: true },
//   { name: "Interest", active: false },
//   { name: "Consideration", active: true },
//   { name: "Intent", active: false },
//   { name: "Evaluation", active: true },
//   { name: "Sales", active: true },
// ];

// const goodies = [
//   { name: "Gym Kit bag", available: true },
//   { name: "Water bottle", available: false },
//   { name: "Towel", available: false },
//   { name: "Protein shake bottle", available: true },
//   { name: "Resistance band", available: false },
// ];

const enabledFeatures = [
  { name: "Call integration", enabled: true },
  { name: "Whatsapp integration", enabled: false },
  { name: "Email integration", enabled: true },
  { name: "Trial class scheduling", enabled: false },
  { name: "Goodies", enabled: true },
];

const PrePaymentSettings: React.FC = () => {
  const [isAddingNewStage, setIsAddingNewStage] = useState(false);
  const [isAddingNewGoody, setIsAddingNewGoody] = useState(false);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [goodies, setGoodies] = useState<Goody[]>([]);
  const [totalStages, setTotalStages] = useState<number>(0);
  const [selectedStageId, setSelectedStageId] = useState<number | undefined>(
    undefined
  );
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

  useEffect(() => {
    fetchFunnelStages();
    fetchGoodies();
  }, []);

  const handleNewFunnelStageCreate = () => {
    fetchFunnelStages();
  };

  const handleStageNameClick = (stageId: number) => () => {
    setIsAddingNewStage(true);
    setSelectedStageId(stageId);
  };

  const fetchFunnelStages = () => {
    const url = `${API.GET_FUNNEL_STAGES}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setFunnelStages(response?.data.stages || []);
          setTotalStages(response?.data.stages.length);
          console.log(response?.data.stages.length);
        } else {
          setFunnelStages([]);
          setTotalStages(0);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setFunnelStages([]);
        setTotalStages(0);
        showAlert(
          "Error occurred while fetching funnel stages. Please try again.",
          "error"
        );
      });
  };

  const fetchGoodies = () => {
    apiGet(API.GET_GOODIES_LIST)
      .then((data) => {
        if (data.status.code === 1000) {
          setGoodies(data.data.goodies);
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while fetching goodies",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to fetch goodies. Please try again.", "error");
      });
  };

  return (
    <Box className="prepayment-settings-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="prepayment-settings-content">
        {/* Funnel Stages */}
        <Card className="card">
          <CardContent>
            <Typography className="card-title">Funnel Stages</Typography>
            <Box className="table">
              <Box className="table-header">
                <Typography className="header-cell">Funnel Stage</Typography>
                <Typography className="header-cell">Active status</Typography>
              </Box>
              <Box className="table-body">
                {funnelStages.map((stage, index) => (
                  <Box key={index} className="table-row">
                    <Typography
                      className="table-cell"
                      onClick={handleStageNameClick(stage.id)}
                    >
                      {stage.name}
                    </Typography>
                    <Switch
                      checked={stage.isActive}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc362e",
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#dc362e",
                          },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
            <Button
              className="add-btn"
              onClick={() => setIsAddingNewStage(true)}
            >
              + Add
            </Button>
          </CardContent>
        </Card>

        {/* Goodies */}
        <Card className="card">
          <CardContent>
            <Typography className="card-title">Goodies</Typography>
            <Box className="table">
              <Box className="table-header">
                <Typography className="header-cell">Goodie name</Typography>
                <Typography className="header-cell">
                  Availability status
                </Typography>
              </Box>
              <Box className="table-body">
                {goodies.map((goodie, index) => (
                  <Box key={index} className="table-row">
                    <Typography className="table-cell">
                      {goodie.goodyName}
                    </Typography>
                    <Switch
                      checked={goodie.isActive}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc362e",
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#dc362e",
                          },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
            <Button
              className="add-btn"
              onClick={() => setIsAddingNewGoody(true)}
            >
              + Add
            </Button>
          </CardContent>
        </Card>

        {/* Enabled Features */}
        <Card className="card">
          <CardContent>
            <Typography className="card-title">Enabled Features</Typography>
            <Box className="table">
              <Box className="table-header">
                <Typography className="header-cell">Feature</Typography>
                <Typography className="header-cell">Enabled status</Typography>
              </Box>
              <Box className="table-body">
                {enabledFeatures.map((feature, index) => (
                  <Box key={index} className="table-row">
                    <Typography className="table-cell">
                      {feature.name}
                    </Typography>
                    <Switch
                      checked={feature.enabled}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#dc362e",
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#dc362e",
                          },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Offer Price Range */}
      <Card className="price-card">
        <CardContent className="price-card-content">
          <Typography className="price-title">
            Rate & Offer visibility
          </Typography>
          <Box className="price-inputs">
            <TextField
              variant="outlined"
              label="min value"
              className="price-field"
            />
            <TextField
              variant="outlined"
              label="max value"
              className="price-field"
            />
          </Box>
        </CardContent>
      </Card>

      {isAddingNewStage && (
        <AddNewFunnelStage
          open={isAddingNewStage}
          onClose={() => {
            setIsAddingNewStage(false);
            setSelectedStageId(undefined);
          }}
          // position={newFunnelStagePosition}
          totalStages={totalStages}
          onCreate={() => handleNewFunnelStageCreate()}
          stageId={selectedStageId}
        />
      )}
      {isAddingNewGoody && (
        <AddNewGoody
          open={isAddingNewGoody}
          onClose={() => {
            setIsAddingNewGoody(false);
          }}
          onCreate={() => fetchGoodies()}
        />
      )}
    </Box>
  );
};

export default PrePaymentSettings;
