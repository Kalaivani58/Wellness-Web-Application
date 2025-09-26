import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Tooltip,
  Chip,
} from "@mui/material";
import Grid from "@mui/material/Unstable_Grid2";
import {
  Close,
  Edit,
  Delete,
  ArrowBackIos,
  ArrowForwardIos,
} from "@mui/icons-material";
import { apiDelete, apiGet } from "../../../../services/ApiServices";

import CustomAlert from "../../../../components/Alert/CustomAlert";
import { useWorkoutContext } from "../../../../context/WorkoutContext";
import * as API from "../../../../constants/api";
import "./WorkoutDetails.scss";
import SpinningLoader from "../../../../components/SpinningLoader/SpinningLoader";
import PTMaleBackSvg from "../../../../components/Svg/PTMaleSvg/PTMaleBackSvg";
import PTMaleFrontSvg from "../../../../components/Svg/PTMaleSvg/PTMaleFrontSvg";

type Muscle = {
  id: string[];
  name: string;
  benefit: string;
};

interface WorkoutDetailsProps {
  open: boolean;
  onClose: () => void;
  workoutId: number | null;
  onEdit: (
    workoutDetails: {
      id: number;
      name: string;
      categoryId: number;
      subcategoryId: number;
      levelId: number;
      caloriesBurnt: number;
      workoutTypeId: number;
      description: string;
      fileUrl: string;
      musclesTargeted: Muscle[];
    },
    callback: () => void
  ) => void;
  onDelete: () => void;
}

const WorkoutDetails: React.FC<WorkoutDetailsProps> = ({
  open,
  onClose,
  workoutId,
  onEdit,
  onDelete,
}) => {
  const { subcategories, levelOptions, categoryOptions, workoutType } =
    useWorkoutContext();
  const [workout, setWorkout] = useState<{
    id: number;
    name: string;
    categoryId: number;
    subcategoryId: number;
    levelId: number;
    caloriesBurnt: number;
    workoutTypeId: number;
    description: string;
    fileUrl: string;
    musclesTargeted: Muscle[];
    createdBy: string;
    isCreator: boolean;
  }>({
    id: 0,
    name: "",
    categoryId: 0,
    subcategoryId: 0,
    levelId: 0,
    caloriesBurnt: 0,
    workoutTypeId: 0,
    description: "",
    fileUrl: "",
    musclesTargeted: [],
    createdBy: "",
    isCreator: false,
  });
  const [loading, setLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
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

  const clickedPaths = workout.musclesTargeted.reduce((acc, muscle) => {
    muscle.id.forEach((muscleId) => {
      acc[muscleId] = true;
    });
    return acc;
  }, {} as Record<string, boolean>);

  const [hoveredMuscleIds, setHoveredMuscleIds] = useState<string[]>([]);

  const handleMouseEnter = (id: string[]) => {
    setHoveredMuscleIds(id);
  };

  const handleMouseLeave = () => {
    setHoveredMuscleIds([]);
  };

  const svgs = [
    <PTMaleFrontSvg
      clickedPaths={clickedPaths}
      hoveredMuscleIds={hoveredMuscleIds}
      targetedMuscles={workout.musclesTargeted}
    />,
    <PTMaleBackSvg
      clickedPaths={clickedPaths}
      hoveredMuscleIds={hoveredMuscleIds}
      targetedMuscles={workout.musclesTargeted}
    />,
  ];
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < svgs.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const refreshWorkoutDetails = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleDeleteClick = () => {
    setOpenConfirm(true);
  };

  const handleConfirmDelete = () => {
    setIsDeleteLoading(true);
    if (!workoutId) {
      showAlert("Invalid workout ID.", "error");
      return;
    }

    apiDelete(`${API.DELETE_WORKOUT_API}/${workoutId}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          showAlert("Workout deleted successfully.", "success");
          onDelete();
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

  const fetchWorkoutDetails = () => {
    apiGet(`${API.GET_WORKOUT_INFO_API}/${workoutId}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const workoutDetails = response?.data || {};

          if (workoutDetails.id) {
            setWorkout({
              ...workoutDetails,
              musclesTargeted:
                typeof workoutDetails.musclesTargeted === "string"
                  ? JSON.parse(workoutDetails.musclesTargeted)
                  : workoutDetails.musclesTargeted,
            });
          } else {
            showAlert("No details found for this workout.", "info");
          }
        } else {
          showAlert(
            message || "An unknown error occurred. Please try again later.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert(
          "Failed to fetch workout details. Please check your connection.",
          "error"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (workoutId) {
      setLoading(true);
      fetchWorkoutDetails();
    }
  }, [workoutId, refreshTrigger]);

  return (
    <Box>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        sx={{ borderRadius: 5 }}
      >
        <DialogTitle className="dialog-title">
          <Typography variant="h6">Workout Details</Typography>
          <Box>
            <Tooltip title="Edit">
              <IconButton
                onClick={() => {
                  onEdit(workout, refreshWorkoutDetails);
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

        <DialogContent sx={{ mt: 1 }}>
          {loading ? (
            <Box mt={10} mb={10}>
              <SpinningLoader />
            </Box>
          ) : workout ? (
            <Grid container spacing={3}>
              {workout?.categoryId === 2 ? (
                <Grid sm={7.6}>
                  <Box
                    component="video"
                    src={workout.fileUrl}
                    controls
                    width="100%"
                    height="90%"
                    mt={1.5}
                    sx={{ borderRadius: 2, objectFit: "cover" }}
                  />
                </Grid>
              ) : (
                <Grid sm={7}>
                  <Box className="svg-container">
                    <IconButton
                      onClick={handlePrev}
                      disabled={currentIndex === 0}
                    >
                      <ArrowBackIos />
                    </IconButton>

                    <Box className="svg-display-box">{svgs[currentIndex]}</Box>

                    <IconButton
                      onClick={handleNext}
                      disabled={currentIndex === svgs.length - 1}
                    >
                      <ArrowForwardIos />
                    </IconButton>
                  </Box>
                </Grid>
              )}

              <Grid sm={workout.categoryId === 2 ? 4.3 : 5}>
                <Typography variant="h5" fontWeight="bold" gutterBottom mt={1}>
                  {workout.name}
                </Typography>

                <Table className="details-table">
                  <TableBody>
                    {[
                      {
                        label: "Workout Type",
                        value:
                          workoutType.find(
                            (workoutType) =>
                              workoutType.id === workout.workoutTypeId
                          )?.type || "Unknown",
                      },
                      {
                        label: "Level",
                        value:
                          levelOptions.find(
                            (level) => level.id === workout.levelId
                          )?.name || "Unknown",
                      },
                      {
                        label: "Category",
                        value:
                          categoryOptions.find(
                            (category) => category.id === workout.categoryId
                          )?.name || "Unknown",
                      },
                      {
                        label: "Sub-category",
                        value:
                          subcategories.find(
                            (subcategory) =>
                              subcategory.id === workout.subcategoryId
                          )?.name || "Unknown",
                      },

                      {
                        label: "Calories Burnt",
                        value: `${workout.caloriesBurnt} kcal`,
                      },
                    ].map((row, index) => (
                      <TableRow
                        key={index}
                        sx={{ borderBottom: "none" }}
                        className="table-row"
                      >
                        <TableCell
                          className="row-label"
                          sx={{
                            fontSize:
                              workout.categoryId === 2 ? "0.8rem" : "1rem",
                          }}
                        >
                          {row.label}:
                        </TableCell>
                        <TableCell
                          className="row-value"
                          sx={{
                            fontSize:
                              workout.categoryId === 2 ? "0.8rem" : "1rem",
                          }}
                        >
                          {row.value}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {workout.categoryId === 2 ? (
                  <>
                    <Typography
                      sx={{ fontSize: "15px", fontWeight: "bold" }}
                      mt={1}
                    >
                      Instructions:
                    </Typography>
                    <Box className="instructions-container">
                      <Typography
                        variant="body1"
                        component="ol"
                        sx={{ paddingLeft: 2 }}
                      >
                        {workout.description
                          .split(".")
                          .filter((sentence) => sentence.trim().length > 0)
                          .map((sentence, index) => (
                            <Typography
                              component="li"
                              key={index}
                              className="instruction-item"
                            >
                              {sentence.trim()}
                            </Typography>
                          ))}
                      </Typography>
                    </Box>
                  </>
                ) : workout.categoryId === 1 ? (
                  <>
                    <Typography
                      sx={{ fontSize: "1rem", fontWeight: "bold" }}
                      mt={2}
                    >
                      Target Muscles:
                    </Typography>
                    <Box className="chip-container">
                      {workout.musclesTargeted.map((muscle, index) => (
                        <Chip
                          key={index}
                          label={muscle.name}
                          onMouseEnter={() => handleMouseEnter(muscle.id)}
                          onMouseLeave={handleMouseLeave}
                          className="chip"
                        />
                      ))}
                    </Box>
                  </>
                ) : null}
              </Grid>
            </Grid>
          ) : (
            <Typography>No workout found</Typography>
          )}
        </DialogContent>
      </Dialog>
      {isDeleteLoading && (
        <Box className="spinning-loader">
          <SpinningLoader />
        </Box>
      )}
    </Box>
  );
};

export default WorkoutDetails;