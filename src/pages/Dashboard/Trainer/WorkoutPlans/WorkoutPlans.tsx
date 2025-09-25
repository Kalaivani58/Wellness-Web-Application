import React, { useState, useEffect } from "react";
import {
  AppBar,
  Tabs,
  Tab,
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Avatar,
  Stack,
} from "@mui/material";
import WorkoutLibrary from "../WorkoutLibrary/WorkoutLibrary";
import CreateWorkoutPlan from "../CreateWorkoutPlan/CreateWorkoutPlan";
import { useWorkoutContext } from "../../../../context/WorkoutContext";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import * as API from "../../../../constants/api";
import { apiGet } from "../../../../services/ApiServices";
import WorkoutPlanDetails from "../WorkoutPlanDetails/WorkoutPlanDetails";
import Loader from "../../../../components/Loader/Loader";
import "./WorkoutPlans.scss";

const WorkoutPlans: React.FC = () => {
  const [activeTab, setActiveTab] = useState(1);
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const { categoryOptions } = useWorkoutContext();
  const [workoutPlans, setWorkoutPlans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "success">(
    "error"
  );
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [workoutPlanIdToEdit, setWorkoutPlanIdToEdit] = useState<number | null>(
    null
  );

  const showAlert = (message: string, severity: "error" | "success") => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    fetchFilteredWorkoutPlans(activeTab);
  }, [activeTab]);

  const fetchFilteredWorkoutPlans = (planCategory: number) => {
    setIsLoading(true);
    apiGet(`${API.GET_FILTERED_WORKOUT_PLAN}?planCategory=${planCategory}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          setWorkoutPlans(response.data);
        } else {
          setWorkoutPlans([]);
          showAlert(message || "No workout plans found.", "error");
        }
      })
      .catch(() => {
        setWorkoutPlans([]);
        showAlert(
          "An error occurred while fetching workout plans. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handlePlanClick = (planId: number) => {
    setSelectedPlan(true);
    setSelectedPlanId(planId);
  };

  const handlePlanEdit = (workoutPlanId: number | null) => {
    setSelectedPlan(false);
    setSelectedPlanId(null);
    setWorkoutPlanIdToEdit(workoutPlanId);
    setShowCreatePlan(true);
  };

  const handlePlanCreation = (workoutPlanId: number | null) => {
    setShowCreatePlan(false);
    fetchFilteredWorkoutPlans(activeTab);
    setSelectedPlanId(workoutPlanId);
    setSelectedPlan(true);
  };

  const handlePlanDeletion = () => {
    setSelectedPlan(false);
    setSelectedPlanId(null);
    fetchFilteredWorkoutPlans(activeTab);
  };

  const handleCancelPlan = () => {
    setShowCreatePlan(false);
  };

  return (
    <Box className="workout-plans-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="header">
        <Typography variant="h5" className="title">
          {showCreatePlan ? "Create Workout Plan" : "Workout Plans"}
        </Typography>
        <Box>
          {!showCreatePlan && (
            <Button
              variant="contained"
              className="create-btn"
              onClick={() => setShowCreatePlan(true)}
            >
              Create
            </Button>
          )}
        </Box>
      </Box>

      {showCreatePlan ? (
        <Box className="workout-content">
          <Box className="library-section">
            <WorkoutLibrary topValue="0.2rem" />
          </Box>
          <Box className="create-plan-section">
            <CreateWorkoutPlan
              activeTab={activeTab}
              workoutPlanId={workoutPlanIdToEdit}
              OnCreate={handlePlanCreation}
              onCancel={handleCancelPlan}
            />
          </Box>
        </Box>
      ) : (
        <>
          <AppBar
            position="static"
            color="default"
            className="tabs-container"
            sx={{ my: 2 }}
          >
            <Tabs
              value={activeTab}
              onChange={(_, newValue) => setActiveTab(newValue)}
              TabIndicatorProps={{ style: { display: "none" } }}
              variant="fullWidth"
            >
              {categoryOptions.map((category) => (
                <Tab
                  key={category.id}
                  label={category.name}
                  value={category.id}
                />
              ))}
            </Tabs>
          </AppBar>

          {isLoading ? (
            <Box className="loading-container">
              <Loader />
            </Box>
          ) : workoutPlans.length > 0 ? (
            <Box className="plans-container">
              {workoutPlans.map((plan) => (
                <Card
                  key={plan.planId}
                  onClick={() => handlePlanClick(plan.planId)}
                  className="plan-card"
                >
                  <CardContent>
                    <Stack className="plan-header">
                      <Avatar
                        src={`https://i.pravatar.cc/100?img=${plan.clientId}`}
                        alt={plan.clientName}
                        className="avatar"
                      />
                      <Box className="plan-details">
                        <Typography variant="body2" className="client-name">
                          {plan.clientName}
                        </Typography>
                        <Typography variant="body2" className="plan-duration">
                          Duration: {plan.workoutPlanDuration} months
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography variant="h6" className="plan-name">
                      {plan.workoutPlanName}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          ) : (
            <Box className="no-plans">
              <Typography variant="h6" color="textSecondary">
                No workout plans available.
              </Typography>
            </Box>
          )}

          {selectedPlan && (
            <WorkoutPlanDetails
              open={!!selectedPlan}
              onClose={() => setSelectedPlan(null)}
              onEdit={handlePlanEdit}
              OnDelete={handlePlanDeletion}
              workoutPlanId={selectedPlanId}
            />
          )}
        </>
      )}
    </Box>
  );
};

export default WorkoutPlans;
