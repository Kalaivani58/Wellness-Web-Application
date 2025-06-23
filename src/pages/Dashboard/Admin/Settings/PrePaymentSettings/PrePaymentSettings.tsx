import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Button,
  Menu,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CloseIcon from "@mui/icons-material/Close";
import "./PrePaymentSettings.scss";
import AddNewFunnelStage from "../../AddNewFunnelStage/AddNewFunnelStage";
import AddNewGoody from "../../AddNewGoody/AddNewGoody";
import AddNewPlan from "../../AddNewPlan/AddNewPlan";
import { apiGet, apiDelete, apiPut } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import { set } from "date-fns";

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

// interface PlanDetails {
//   id: number;
//   planName: string;
//   planDuration: number;
//   actualAmount: number;
//   standardDiscountPercentage: number;
//   standardAmount: number;
//   minDiscountPercentage: number;
//   maxDiscountPercentage: number;
//   branchId: number;
//   createdBy: number;
// }

interface Features {
  id: number;
  featureName: string;
  isActive: boolean;
  createdBy: number;
}

const PrePaymentSettings: React.FC<PrepaymentSettingsProps> = ({
  branchId,
}) => {
  const location = useLocation<{ highlightFunnel?: boolean }>();
  const navigate = useNavigate();
  const [highlightFunnel, setHighlightFunnel] = useState(
    location.state?.highlightFunnel ?? false
  );
  const [isAddingNewStage, setIsAddingNewStage] = useState(false);
  const [isAddingNewGoody, setIsAddingNewGoody] = useState(false);
  // const [isAddingNewPlan, setIsAddingNewPlan] = useState(false);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [selectedStageId, setSelectedStageId] = useState<number | undefined>(
    undefined
  );
  const [goodies, setGoodies] = useState<Goody[]>([]);
  const [selectedGoodyId, setSelectedGoodyId] = useState<number | undefined>(
    undefined
  );
  // const [plans, setPlans] = useState<PlanDetails[]>([]);
  // const [selectedPlanId, setSelectedPlanId] = useState<number | undefined>(
  //   undefined
  // );

  const [features, setFeatures] = useState<Features[]>([]);

  // const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  // const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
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

  // const scrollRef = useRef<HTMLDivElement>(null);

  // const scroll = (direction: "left" | "right") => {
  //   if (scrollRef.current) {
  //     const scrollAmount = direction === "left" ? -600 : 600;
  //     scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  //   }
  // };

  useEffect(() => {
    fetchFunnelStages();
    fetchGoodies();
    fetchFeatures();
    // fetchPlans();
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

  // const fetchPlans = () => {
  //   apiGet(`${API.GET_PRICING_PLANS}?branchId=${Number(branchId)}`)
  //     .then((data) => {
  //       if (data.status.code === 1000) {
  //         // console.log("Plans data:", data.data.offerPlans); 
  //         setPlans(data.data.offerPlans);
  //       } else {
  //         showAlert(
  //           data.status.message || "Failed to fetch plans. Please try again.",
  //           "error"
  //         );
  //       }
  //     })
  //     .catch(() => {
  //       showAlert("Something went wrong while fetching plans.", "error");
  //     });
  // };

  // const handleDeletePlan = (planId: number) => {
  //   const url = `${API.DELETE_PRICING_PLAN}/${planId}`;
  //   apiDelete(url)
  //     .then((response) => {
  //       const statusCode: number = response?.status?.code;
  //       const message: string = response?.status?.message;

  //       if (statusCode === 1000) {
  //         fetchPlans();
  //         showAlert("Plan deleted successfully", "success");
  //       } else {
  //         showAlert(message, "error");
  //       }
  //     })
  //     .catch(() => {
  //       showAlert("Failed to delete plan. Please try again.", "error");
  //     });
  // };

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

  // const getColorTheme = (index: number): string => {
  //   const colorThemes = ['color-theme-1', 'color-theme-2', 'color-theme-3', 'color-theme-4'];
  //   return colorThemes[index % 4];
  // };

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
                        handleUpdateFunnelStage(stage.id, !stage.isActive)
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

      {/* <Box className="plans-and-offer-header">
        <Typography className="plans-title">Plans & Offers</Typography>

        <Typography
          className="add-plan-button"
          onClick={() => setIsAddingNewPlan(true)}
        >
          Add plan +
        </Typography>
      </Box> */}

      {/* <Box className="plans-wrapper">
        <Box className="plans-container" ref={scrollRef}>
          {plans.map((plan, index) => (
            <Card key={plan.id} className={`plan-card ${getColorTheme(index)}`}>
              <CardContent>
                <Box className="plan-header">
                  <Typography className="plan-title">
                    {plan.planName}
                  </Typography>

                  <Box className="plan-duration-box">
                    <Box className="duration-pill">
                      {plan.planDuration} Months
                    </Box>

                    <IconButton
                      onClick={(e) => {
                        setAnchorEl(e.currentTarget);
                        setSelectedPlanId(plan.id);
                      }}
                      sx={{ padding: 0 }}
                    >
                      <MoreVertIcon sx={{ alignSelf: "flex-end" }} />
                    </IconButton>

                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl) && selectedPlanId === plan.id}
                      onClose={() => setAnchorEl(null)}
                    >
                      <MenuItem
                        onClick={() => {
                          setIsAddingNewPlan(true);
                          setAnchorEl(null);
                        }}
                      >
                        Edit
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          setOpenDeleteDialog(true);
                          setAnchorEl(null);
                        }}
                      >
                        Delete
                      </MenuItem>
                    </Menu>
                  </Box>
                </Box>

                <Box className="plan-details-grid">
                  <Box className="detail-row">
                    <Typography className="label">Actual Amount</Typography>
                    <Typography className="colon">:</Typography>
                    <Typography className="value actual-amount">
                      ₹{plan.actualAmount}
                    </Typography>
                  </Box>

                  <Box className="detail-row">
                    <Typography className="std-amt-label">Standard Amount</Typography>
                    <Typography className="colon">:</Typography>
                    <Typography className="value standard-amount">
                      ₹{plan.standardAmount}
                    </Typography>
                  </Box>

                  <Box className="detail-row">
                    <Typography className="label">Standard Discount</Typography>
                    <Typography className="colon">:</Typography>
                    <Box className="value">
                      <Box className="discount-badge">
                        {plan.standardDiscountPercentage}%
                      </Box>
                    </Box>
                  </Box>

                  <Box className="detail-row">
                    <Typography className="label">AI Discount Range</Typography>
                    <Typography className="colon">:</Typography>
                    <Typography className="value">
                      {plan.minDiscountPercentage}% - {plan.maxDiscountPercentage}%
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}

          <Dialog
            open={openDeleteDialog}
            onClose={() => setOpenDeleteDialog(false)}
            maxWidth="md"
            className="delete-dialog"
          >
            <DialogTitle
            >
              {plans.find((plan) => plan.id === selectedPlanId)?.planName} Plan
              <IconButton onClick={() => setOpenDeleteDialog(false)}>
                <CloseIcon className="close-icon" />
              </IconButton>
            </DialogTitle>

            <DialogContent>
              <Typography>
                Do you really want to delete{" "}
                {plans.find((plan) => plan.id === selectedPlanId)?.planName}{" "}
                plan?
              </Typography>
            </DialogContent>

            <DialogActions>
              <Button
                onClick={() => setOpenDeleteDialog(false)}
                variant="outlined"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedPlanId) {
                    handleDeletePlan(selectedPlanId);
                  }
                  setOpenDeleteDialog(false);
                }}
                color="error"
                variant="contained"
                className="delete-button"
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Box>

        <Box className="scroll-arrow left" onClick={() => scroll("left")}>
          {"<"}
        </Box>
        <Box className="scroll-arrow right" onClick={() => scroll("right")}>
          {">"}
        </Box>
      </Box> */}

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

      {/* {isAddingNewPlan && (
        <AddNewPlan
          open={isAddingNewPlan}
          onClose={() => {
            setIsAddingNewPlan(false);
            setSelectedPlanId(undefined);
          }}
          planId={selectedPlanId}
          branchId={branchId}
          onCreate={fetchPlans}
        />
      )} */}
    </Box>
  );
};

export default PrePaymentSettings;
