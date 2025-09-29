import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Button,
} from "@mui/material";
import "./PrePaymentSettings.scss";
import AddNewFunnelStage from "../../AddNewFunnelStage/AddNewFunnelStage";
import AddNewGoody from "../../AddNewGoody/AddNewGoody";
import { apiGet, apiPut } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import CustomAlert from "../../../../../components/Alert/CustomAlert";

type PrepaymentSettingsProps = {
  branchId: number | null;
};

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

interface Features {
  id: number;
  featureName: string;
  isActive: boolean;
  createdBy: number;
}

const PrePaymentSettings: React.FC<PrepaymentSettingsProps> = ({
  branchId,
}) => {
  const location = useLocation(); // FIX: Removed generic type argument
  const navigate = useNavigate();
  const [highlightFunnel, setHighlightFunnel] = useState(
    location.state?.highlightFunnel ?? false
  );
  const [isAddingNewStage, setIsAddingNewStage] = useState(false);
  const [isAddingNewGoody, setIsAddingNewGoody] = useState(false);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [selectedStageId, setSelectedStageId] = useState<number | undefined>(
    undefined
  );
  const [goodies, setGoodies] = useState<Goody[]>([]);
  const [selectedGoodyId, setSelectedGoodyId] = useState<number | undefined>(
    undefined
  );

  const [features, setFeatures] = useState<Features[]>([]);
  const [totalStages, setTotalStages] = useState<number>(0);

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
    fetchFeatures();
  }, []);

  const handleNewFunnelStageCreate = () => {
    fetchFunnelStages();
  };

  useEffect(() => {
    if (location.state?.highlightFunnel) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const handleStageNameClick = (stageId: number) => () => {
    setHighlightFunnel(false);
    setIsAddingNewStage(true);
    setSelectedStageId(stageId);
  };

  const fetchFunnelStages = () => {
    const url = `${API.GET_FUNNEL_STAGES}?branchId=${Number(branchId)}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setFunnelStages(response?.data.stages || []);
          setTotalStages(response?.data.stages.length);
        } else if (statusCode === 4002) {
          setFunnelStages([]);
          setTotalStages(0);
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
    apiGet(`${API.GET_GOODIES_LIST}?branchId=${Number(branchId)}`)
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

  const fetchFeatures = () => {
    apiGet(`${API.GET_CRM_FEATURES}?branchId=${Number(branchId)}`)
      .then((data) => {
        if (data.status.code === 1000) {
          setFeatures(data.data.crmSettings);
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while fetching features",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to fetch features. Please try again.", "error");
      });
  };

  const handleUpdateGoody = (goodyId: number, activeStatus: boolean) => {
    apiPut(`${API.UPDATE_GOODY}/${goodyId}`, {
      isActive: activeStatus,
    })
      .then((data) => {
        if (data.status.code === 1000) {
          fetchGoodies();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while updating goody",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to update goody. Please try again.", "error");
      });
  };

  const handleUpdateFeature = (featureId: number, activeStatus: boolean) => {
    apiPut(`${API.UPDATE_CRM_FEATURE}/${featureId}`, {
      isActive: activeStatus,
    })
      .then((data) => {
        if (data.status.code === 1000) {
          fetchFeatures();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while updating feature",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to update feature. Please try again.", "error");
      });
  };

  const handleUpdateFunnelStage = (stageId: number, activeStatus: boolean) => {
    apiPut(`${API.UPDATE_FUNNEL_STAGE}/${stageId}`, {
      isActive: activeStatus,
    })
      .then((data) => {
        if (data.status.code === 1000) {
          fetchFunnelStages();
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while updating funnel stage",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to update funnel stage. Please try again.", "error");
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
        <Card className={`card ${highlightFunnel ? "glow-card" : ""}`}>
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
                      onChange={() => {
                        setHighlightFunnel(false);
                        handleUpdateFunnelStage(stage.id, !stage.isActive);
                      }}
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#2ead84",
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#2ead84",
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
              Add +
            </Button>
          </CardContent>
        </Card>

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
                    <Typography
                      className="table-cell"
                      onClick={() => {
                        setSelectedGoodyId(goodie.id);
                        setIsAddingNewGoody(true);
                      }}
                    >
                      {goodie.goodyName}
                    </Typography>
                    <Switch
                      checked={goodie.isActive}
                      onChange={() =>
                        handleUpdateGoody(goodie.id, !goodie.isActive)
                      }
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#2ead84",
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#2ead84",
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
              Add +
            </Button>
          </CardContent>
        </Card>

        <Card className="card">
          <CardContent>
            <Typography className="card-title">Enabled Features</Typography>
            <Box className="table">
              <Box className="table-header">
                <Typography className="header-cell">Feature</Typography>
                <Typography className="header-cell">Enabled status</Typography>
              </Box>
              <Box className="table-body">
                {features.map((feature, index) => (
                  <Box key={index} className="table-row">
                    <Typography>{feature.featureName}</Typography>
                    <Switch
                      checked={feature.isActive}
                      onChange={() =>
                        handleUpdateFeature(feature.id, !feature.isActive)
                      }
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#2ead84",
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#2ead84",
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

      {isAddingNewStage && (
        <AddNewFunnelStage
          open={isAddingNewStage}
          onClose={() => {
            setIsAddingNewStage(false);
            setSelectedStageId(undefined);
          }}
          totalStages={totalStages}
          branchId={branchId}
          onCreate={() => handleNewFunnelStageCreate()}
          stageId={selectedStageId}
        />
      )}
      {isAddingNewGoody && (
        <AddNewGoody
          open={isAddingNewGoody}
          onClose={() => {
            setIsAddingNewGoody(false);
            setSelectedGoodyId(undefined);
          }}
          branchId={branchId}
          onCreate={() => fetchGoodies()}
          goodyId={selectedGoodyId}
        />
      )}
    </Box>
  );
};

export default PrePaymentSettings;