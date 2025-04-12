import React, { useState, useEffect, useRef } from "react";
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

interface PlanDetails {
  id: number;
  planName: string;
  planDuration: number;
  actualAmount: number;
  standardDiscountPercentage: number;
  standardAmount: number;
  minDiscountPercentage: number;
  maxDiscountPercentage: number;
  branchId: number;
  createdBy: number;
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
  const [isAddingNewStage, setIsAddingNewStage] = useState(false);
  const [isAddingNewGoody, setIsAddingNewGoody] = useState(false);
  const [isAddingNewPlan, setIsAddingNewPlan] = useState(false);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const [selectedStageId, setSelectedStageId] = useState<number | undefined>(
    undefined
  );
  const [goodies, setGoodies] = useState<Goody[]>([]);
  const [selectedGoodyId, setSelectedGoodyId] = useState<number | undefined>(
    undefined
  );
  const [plans, setPlans] = useState<PlanDetails[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<number | undefined>(
    undefined
  );

  const [features, setFeatures] = useState<Features[]>([]);

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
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

  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -600 : 600;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  useEffect(() => {
    fetchFunnelStages();
    fetchGoodies();
    fetchFeatures();
    fetchPlans();
  }, []);

  const handleNewFunnelStageCreate = () => {
    fetchFunnelStages();
  };

  const handleStageNameClick = (stageId: number) => () => {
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

  const fetchPlans = () => {
    apiGet(`${API.GET_PRICING_PLANS}?branchId=${Number(branchId)}`)
      .then((data) => {
        if (data.status.code === 1000) {
          setPlans(data.data.offerPlans);
        } else {
          showAlert(
            data.status.message || "Failed to fetch plans. Please try again.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Something went wrong while fetching plans.", "error");
      });
  };

  const handleDeletePlan = (planId: number) => {
    const url = `${API.DELETE_PRICING_PLAN}/${planId}`;
    apiDelete(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          fetchPlans();
          showAlert("Plan deleted successfully", "success");
        } else {
          showAlert(message, "error");
        }
      })
      .catch(() => {
        showAlert("Failed to delete plan. Please try again.", "error");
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

  // const handleUpdateFeature = (featureId: number, activeStatus: boolean) => {
  //   apiPut(`${API.UPDATE_GOODY}/${featureId}`, {
  //     isActive: activeStatus,
  //   })
  //     .then((data) => {
  //       if (data.status.code === 1000) {
  //         fetchGoodies();
  //       } else {
  //         showAlert(
  //           data.status.message ||
  //             "Unexpected error occurred while updating goody",
  //           "error"
  //         );
  //       }
  //     })
  //     .catch(() => {
  //       showAlert("Failed to update goody. Please try again.", "error");
  //     });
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
                      onChange={() =>
                        handleUpdateFunnelStage(stage.id, !stage.isActive)
                      }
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
                {features.map((feature, index) => (
                  <Box key={index} className="table-row">
                    <Typography className="table-cell">
                      {feature.featureName}
                    </Typography>
                    <Switch
                      checked={feature.isActive}
                      // onChange={() =>
                      //   handleUpdateFeature(feature.id, !feature.isActive)
                      // }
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

      <Box className="plans-and-offer-header">
        <Typography
          paddingLeft={2}
          sx={{
            fontSize: "1rem",
            textDecoration: "underline",
            // color: "#dc362e",
            fontWeight: "bold",
            marginBottom: "0.5rem",
          }}
        >
          Plans & Offers
        </Typography>

        <Typography
          marginRight={2}
          sx={{
            fontSize: "0.9rem",
            padding: "0.2rem 0.5rem",
            // color: "#dc362e",
            fontWeight: "400",
            backgroundColor: "#dc362e",
            color: "white",
            borderRadius: "0.25rem",
            border: "1px solid #dc362e",
            "&:hover": {
              cursor: "pointer",
            },
          }}
          onClick={() => setIsAddingNewPlan(true)}
        >
          Add plan +
        </Typography>
      </Box>

      <Box className="plans-wrapper">
        <Box className="plans-container" ref={scrollRef}>
          {plans.map((plan, index) => (
            <Card
              key={index}
              className="plan-card"
              // onClick={() => {
              //   setSelectedPlanId(plan.id);
              //   setIsAddingNewPlan(true);
              // }}
              sx={{
                "&:hover": {
                  cursor: "pointer",
                },
              }}
            >
              <CardContent>
                <Box className="plan-header">
                  <Typography className="plan-title">
                    {plan.planName}
                  </Typography>

                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={2}
                  >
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
                          // handleDeletePlan(plan.id);
                          setOpenDeleteDialog(true);
                          setAnchorEl(null);
                        }}
                      >
                        Delete
                      </MenuItem>
                    </Menu>
                  </Box>
                </Box>

                <Box className="amount-section">
                  <Typography className="label">Actual amount :</Typography>
                  <Typography className="actual-amount">
                    ₹{plan.actualAmount}
                  </Typography>
                </Box>

                <Box className="amount-section">
                  <Typography className="label">Standard amount :</Typography>
                  <Typography className="standard-amount">
                    ₹{plan.standardAmount}
                  </Typography>
                </Box>

                <Box className="discount-section">
                  <Box className="discount-row">
                    <Typography className="label">
                      Standard Discount :
                    </Typography>
                    <Box className="discount-badge">
                      {plan.standardDiscountPercentage} %
                    </Box>
                  </Box>

                  <Box className="discount-row">
                    <Typography className="label">
                      AI Discount Range :
                    </Typography>
                    <Typography className="amount-value">
                      {plan.minDiscountPercentage} % -{" "}
                      {plan.maxDiscountPercentage} %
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
          >
            <DialogTitle
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1,
              }}
            >
              Are you sure?
              <IconButton onClick={() => setOpenDeleteDialog(false)}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent>
              <Typography>Do you really want to delete this plan?</Typography>
            </DialogContent>

            <DialogActions sx={{ padding: "0 1.5rem 1rem" }}>
              <Button
                onClick={() => setOpenDeleteDialog(false)}
                variant="outlined"
                sx={{ textTransform: "none" }}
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
                sx={{ textTransform: "none" }}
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

      {isAddingNewPlan && (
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
      )}
    </Box>
  );
};

export default PrePaymentSettings;
