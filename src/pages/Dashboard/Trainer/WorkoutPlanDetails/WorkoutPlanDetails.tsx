import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  List,
  ListItem,
  ListItemText,
  Tooltip,
  Button,
  DialogActions,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Close, Edit, Delete } from "@mui/icons-material";
import { apiGet, apiDelete } from "../../../../services/ApiServices";
import * as API from "../../../../constants/Api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import SpinningLoader from "../../../../components/SpinningLoader/SpinningLoader";
import "./WorkoutPlanDetails.scss";

dayjs.extend(utc);

interface Muscle {
  id: string[];
  name: string;
  benefit: string;
}

interface Workout {
  id: number;
  name: string;
  levelId: number;
  fileUrl: string | null;
  musclesTargeted: Muscle[];
}

interface WorkoutDetail {
  id: number;
  name: string;
  reps: number;
  sets: number;
  weight: number;
  activeTab: number;
  workout: Workout;
}

interface WorkoutDay {
  id: number;
  sessionStartTime: number;
  sessionEndTime: number;
  workouts: Record<number, WorkoutDetail>;
}

interface Milestone {
  id: number;
  startDate: number;
  endDate: number;
  workoutDays: Record<number, WorkoutDay>;
}

interface WorkoutPlan {
  clientId: number;
  clientName: string;
  trainerId: number;
  workoutPlanName: string;
  workoutPlanDuration: number;
  startTime: number;
  endTime: number;
  workoutPlans: Record<number, Milestone>;
}

interface WorkoutPlanDetailsProps {
  open: boolean;
  onClose: () => void;
  onEdit: (workoutPlanId: number | null) => void;
  OnDelete: () => void;
  workoutPlanId: number | null;
}

const WorkoutPlanDetails: React.FC<WorkoutPlanDetailsProps> = ({
  open,
  onClose,
  onEdit,
  OnDelete,
  workoutPlanId,
}) => {
  const [workoutPlanData, setWorkoutPlanData] = useState<WorkoutPlan | null>(
    null
  );

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [isPlanLoading, setIsPlanLoading] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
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
    if (workoutPlanId) {
      fetchWorkoutPlan(workoutPlanId);
    }
  }, [workoutPlanId]);

  const fetchWorkoutPlan = (planId: number) => {
    setIsPlanLoading(true);
    apiGet(`${API.GET_WORKOUT_PLAN_INFO_API}/${planId}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const parsedWorkoutPlans =
            typeof response.data.workoutPlans === "string"
              ? JSON.parse(response.data.workoutPlans)
              : response.data.workoutPlans;

          setWorkoutPlanData({
            ...response.data,
            workoutPlans: parsedWorkoutPlans,
          });
        } else {
          showAlert(message || "Failed to fetch workout plan.", "error");
        }
      })
      .catch(() => {
        showAlert(
          "An error occurred while fetching the workout plan. Please try again later.",
          "error"
        );
      }).finally(() => {
        setIsPlanLoading(false);
      });
  };

  const handleDeleteClick = () => {
    setOpenConfirm(true);
  };

  const handleConfirmDelete = () => {
    setIsDeleteLoading(true);
    if (!workoutPlanId) {
      showAlert("Invalid workout ID.", "error");
      return;
    }

    apiDelete(`${API.DELETE_WORKOUT_PLAN_API}/${workoutPlanId}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          showAlert("Workout deleted successfully.", "success");
          OnDelete();
        } else {
          showAlert(message || "Failed to delete workout.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to delete workout. Please try again.", "error");
      })
      .finally(() => {
        setIsDeleteLoading(false);
        setOpenConfirm(false);
      });
  };

  return (
    <Box className="workout-plan-details">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        className="workout-plan-dialog"
      >
        <DialogTitle className="dialog-title">
          <Typography variant="h5" fontWeight="bold">
            Workout Plan Details
          </Typography>

          <Box className="icons-box">
            <Tooltip title="Edit">
              <IconButton
                onClick={() => {
                  onEdit(workoutPlanId);
                }}
                className="icon-buttons"
              >
                <Edit className="icon" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Delete">
              <IconButton onClick={handleDeleteClick} className="icon-buttons">
                <Delete className="icon" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Close">
              <IconButton onClick={onClose} className="icon-buttons">
                <Close className="icon" />
              </IconButton>
            </Tooltip>
          </Box>

          <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
            <DialogTitle>
              Delete Workout
              <IconButton
                edge="end"
                onClick={() => setOpenConfirm(false)}
                aria-label="close"
                sx={{
                  position: "absolute",
                  right: 15,
                  top: 5,
                }}
              >
                <Close />
              </IconButton>
            </DialogTitle>
            <DialogContent>
              Are you sure you want to delete this workout?
            </DialogContent>
            <DialogActions className="dialog-actions">
              <Button
                onClick={() => setOpenConfirm(false)}
                color="primary"
                variant="outlined"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmDelete}
                variant="contained"
                className="delete-workout"
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </DialogTitle>

        <DialogContent dividers>
          {workoutPlanData ? (
            <>
              <Box mb={3} mt={2}>
                <Typography variant="body1" fontWeight="bold">
                  Plan Name: <strong>{workoutPlanData.workoutPlanName}</strong>
                </Typography>
                <Typography variant="body1">
                  Client Name: <strong>{workoutPlanData.clientName}</strong>
                </Typography>
                <Typography variant="body1">
                  Duration:{" "}
                  <strong>
                    {workoutPlanData.workoutPlanDuration} month(s)
                  </strong>
                </Typography>
              </Box>

              {Object.values(workoutPlanData.workoutPlans).map((milestone) => (
                <Accordion key={milestone.id} sx={{ mb: 2 }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="h6">
                      Milestone {milestone.id} -{" "}
                      {dayjs.unix(milestone.startDate).format("MMM DD, YYYY")} -{" "}
                      {dayjs.unix(milestone.endDate).format("MMM DD, YYYY")}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {Object.values(milestone.workoutDays).map((day) => (
                      <Accordion key={day.id} sx={{ mb: 2, ml: 2 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Typography variant="body1" fontWeight="bold">
                            Day {day.id} | Start:{" "}
                            {dayjs
                              .utc(day.sessionStartTime)
                              .format("hh:mm A")}{" "}
                            | End:{" "}
                            {dayjs.utc(day.sessionEndTime).format("hh:mm A")}
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <TableContainer component={Paper}>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>
                                    <strong>Workout Name</strong>
                                  </TableCell>
                                  <TableCell>
                                    <strong>Reps</strong>
                                  </TableCell>
                                  <TableCell>
                                    <strong>Sets</strong>
                                  </TableCell>
                                  <TableCell>
                                    <strong>Weight (kg)</strong>
                                  </TableCell>
                                  <TableCell>
                                    <strong>Muscle Targeted</strong>
                                  </TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {Object.values(day.workouts).map((workout) => (
                                  <TableRow key={workout.id}>
                                    <TableCell>{workout.name}</TableCell>
                                    <TableCell>{workout.reps}</TableCell>
                                    <TableCell>{workout.sets}</TableCell>
                                    <TableCell>{workout.weight}</TableCell>
                                    <TableCell>
                                      <List dense>
                                        {workout.workout.musclesTargeted.map(
                                          (muscle, index) => (
                                            <ListItem key={index} sx={{ p: 0 }}>
                                              <ListItemText
                                                primary={muscle.name}
                                                secondary={muscle.benefit}
                                              />
                                            </ListItem>
                                          )
                                        )}
                                      </List>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </AccordionDetails>
                </Accordion>
              ))}
            </>
          ) : (
            <Typography>Loading workout plan...</Typography>
          )}
        </DialogContent>
      </Dialog>
      {isDeleteLoading || isPlanLoading && (
        <Box className="spinning-loader">
          <SpinningLoader />
        </Box>
      )}
    </Box>
  );
};

export default WorkoutPlanDetails;
