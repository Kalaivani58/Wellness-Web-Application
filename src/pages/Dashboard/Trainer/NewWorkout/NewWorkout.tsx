import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputLabel,
  FormControl,
  Select,
  MenuItem,
  Button,
  Typography,
  FormHelperText,
  Box,
  IconButton,
  Chip,
  Modal,
} from "@mui/material";
import { Close, ArrowBackIos, ArrowForwardIos } from "@mui/icons-material";
import { keyframes } from "@mui/system";
import uploadGif from "../../../../assets/media/gif/upload.gif";
import { useDropzone } from "react-dropzone";
import { useWorkoutContext } from "../../../../context/WorkoutContext";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { apiPost, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import "./NewWorkout.scss";
import SpinningLoader from "../../../../components/SpinningLoader/SpinningLoader";
import PTMaleFrontSvg from "../../../../components/Svg/PTMaleSvg/PTMaleFrontSvg";
import PTMaleBackSvg from "../../../../components/Svg/PTMaleSvg/PTMaleBackSvg";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
`;

type Muscle = {
  id: string[];
  name: string;
  benefit: string;
};

interface NewWorkoutProps {
  open: boolean;
  onClose: () => void;
  activeTab: number;
  workoutDetails?: {
    id: number;
    name: string;
    categoryId: number;
    subcategoryId: number;
    levelId: number;
    caloriesBurnt: number;
    description: string;
    fileUrl: string;
    workoutTypeId: number;
    musclesTargeted: Muscle[];
  };
  onCreate: (workoutId: number) => void;
}

const NewWorkout: React.FC<NewWorkoutProps> = ({
  open,
  onClose,
  activeTab,
  workoutDetails,
  onCreate,
}) => {
  const [workoutName, setWorkoutName] = useState("");
  const [workoutId, setWorkoutId] = useState<number>();
  const [categoryId, setCategoryId] = useState<number>();
  const [subcategoryId, setSubcategoryId] = useState<number>();
  const [workoutTypeId, setWorkoutTypeId] = useState<number>();
  const [levelId, setLevelId] = useState<number>();
  const [calories, setCalories] = useState<number>();
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { subcategories, levelOptions, workoutType } = useWorkoutContext();
  const [editingMode, setEditingMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const selectedSubcategory = subcategories.find(
    (subcategory) => subcategory.id === subcategoryId
  );
  const selectedLevel = levelOptions.find((level) => level.id === levelId);
  const selectedWorkoutType = workoutType.find(
    (workoutType) => workoutType.id === workoutTypeId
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
  const [selectedMuscles, setSelectedMuscles] = useState<
    { id: string[]; name: string; benefit: string }[]
  >([]);

  const [clickedPaths, setClickedPaths] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [isMuscleFieldsVisible, setIsMuscleFieldsVisible] = useState(false);
  const [currentMuscle, setCurrentMuscle] = useState<{
    id: string[];
    name: string;
    benefit: string;
  } | null>(null);

  const [hoveredMuscleIds, setHoveredMuscleIds] = useState<string[]>([]);
  const [tempSelectedIds, setTempSelectedIds] = useState<string[]>([]);
  const [currentSvgIndex, setCurrentSvgIndex] = useState(0);

  useEffect(() => {
    const fetchVideoFile = async (url: string) => {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        const file = new File([blob], "workout-video.mp4", { type: blob.type });
        setFile(file);
      } catch (error) {
        showAlert(`Error fetching video file: ${error}`, "error");
      }
    };

    if (workoutDetails) {
      setWorkoutId(workoutDetails.id);
      setWorkoutName(workoutDetails.name);
      setCategoryId(workoutDetails.categoryId);
      setSubcategoryId(workoutDetails.subcategoryId);
      setWorkoutTypeId(workoutDetails.workoutTypeId);
      setLevelId(workoutDetails.levelId);
      setCalories(workoutDetails.caloriesBurnt);
      setDescription(workoutDetails.description);
      if (workoutDetails.fileUrl) {
        setVideoUrl(workoutDetails.fileUrl);
        fetchVideoFile(workoutDetails.fileUrl);
      }
      if (workoutDetails.musclesTargeted) {
        setSelectedMuscles(workoutDetails.musclesTargeted);
        const newClickedPaths = workoutDetails.musclesTargeted.reduce(
          (acc, muscle) => {
            muscle.id.forEach((muscleId) => {
              acc[muscleId] = true;
            });
            return acc;
          },
          {} as Record<string, boolean>
        );
        setClickedPaths(newClickedPaths);
      }
      setEditingMode(true);
    } else {
      setEditingMode(false);
    }
  }, [workoutDetails]);

  const handleMouseEnter = (id: string[]) => {
    setHoveredMuscleIds(id);
  };

  const handleMouseLeave = () => {
    setHoveredMuscleIds([]);
  };
  const handlePathClick = (id: string) => {
    const isIdInSelectedMuscles = selectedMuscles.some((muscle) =>
      muscle.id.includes(id)
    );

    if (!isIdInSelectedMuscles) {
      setTempSelectedIds((prev) =>
        prev.includes(id)
          ? prev.filter((muscleId) => muscleId !== id)
          : [...prev, id]
      );

      setClickedPaths((prev) => ({
        ...prev,
        [id]: !prev[id],
      }));
    }
    setErrors((prev) => ({ ...prev, selectedMuscles: "" }));
  };

  const svgs = [
    <PTMaleFrontSvg
      onClick={handlePathClick}
      clickedPaths={clickedPaths}
      hoveredMuscleIds={hoveredMuscleIds}
    />,
    <PTMaleBackSvg
      onClick={handlePathClick}
      clickedPaths={clickedPaths}
      hoveredMuscleIds={hoveredMuscleIds}
    />,
  ];

  const handleNext = () => {
    if (currentSvgIndex < svgs.length - 1) {
      setCurrentSvgIndex(currentSvgIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentSvgIndex > 0) {
      setCurrentSvgIndex(currentSvgIndex - 1);
    }
  };

  const addSelectedMuscles = () => {
    if (tempSelectedIds.length === 0) return;
    openMuscleModal(tempSelectedIds);
  };

  const openMuscleModal = (muscleIds: string[]) => {
    const existingMuscle = selectedMuscles.find(
      (muscle) =>
        muscleIds.every((id) => muscle.id.includes(id)) &&
        muscle.id.length === muscleIds.length
    );

    setCurrentMuscle(
      existingMuscle
        ? { ...existingMuscle }
        : { id: muscleIds, name: "", benefit: "" }
    );

    setIsMuscleFieldsVisible(true);
  };

  const closeMuscleModal = () => {
    if (currentMuscle) {
      setClickedPaths((prev) => ({ ...prev, [currentMuscle.id]: false }));
    }
    setIsMuscleFieldsVisible(false);
    setCurrentMuscle(null);
    setErrors((prev) => ({ ...prev, muscleName: "", muscleBenefit: "" }));
  };

  const handleBenefitChange = (field: "name" | "benefit", value: string) => {
    if (currentMuscle) {
      const formattedValue =
        field === "benefit"
          ? value
              .split("\n")
              .map((line) => {
                const trimmedLine = line.trim(); // Trim spaces only for bullet check
                return trimmedLine === ""
                  ? line // Keep empty lines untouched
                  : trimmedLine.startsWith("• ")
                  ? line // Keep existing bullets
                  : `• ${line}`; // Add bullet to lines without one
              })
              .join("\n")
          : value;

      setCurrentMuscle((prev) =>
        prev ? { ...prev, [field]: formattedValue } : prev
      );

      setErrors((prevErrors) => {
        const newErrors = { ...prevErrors };
        delete newErrors[field === "name" ? "muscleName" : "muscleBenefit"];
        return newErrors;
      });
    }
  };

  const handleAddMuscle = () => {
    if (tempSelectedIds.length === 0) return;

    const newErrors: Record<string, string> = {};

    if (!currentMuscle?.name) newErrors.muscleName = "Muscle name is required*";
    if (!currentMuscle?.benefit)
      newErrors.muscleBenefit = "Muscle benefit is required*";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSelectedMuscles((prev) => [...prev, currentMuscle]);
    setIsMuscleFieldsVisible(false);
    setErrors((prev) => ({ ...prev, selectedMuscles: "" }));

    setTempSelectedIds([]);
  };

  const handleUpdateMuscle = () => {
    const newErrors: Record<string, string> = {};

    if (!currentMuscle?.name) newErrors.muscleName = "Muscle name is required";
    if (!currentMuscle?.benefit)
      newErrors.muscleBenefit = "Muscle benefit is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSelectedMuscles((prev) =>
      prev.map((muscle) =>
        muscle.id === currentMuscle?.id
          ? { ...muscle, ...currentMuscle }
          : muscle
      )
    );
    setIsMuscleFieldsVisible(false);
    setErrors((prev) => ({ ...prev, selectedMuscles: "" }));
  };

  const removeMuscle = (muscleIds: string[]) => {
    setSelectedMuscles((prev) =>
      prev.filter((muscle) => !(muscle.id === muscleIds))
    );

    handleMouseLeave();

    setClickedPaths((prev) => {
      const updatedPaths = { ...prev };
      muscleIds.forEach((id) => {
        updatedPaths[id] = false;
      });
      return updatedPaths;
    });
  };

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const uploadedFile = acceptedFiles[0];

        if (videoUrl) {
          URL.revokeObjectURL(videoUrl);
        }

        const newVideoUrl = URL.createObjectURL(uploadedFile);
        setFile(uploadedFile);
        setVideoUrl(newVideoUrl);
        setErrors((prevErrors) => ({
          ...prevErrors,
          file: "",
        }));
      }
    },
    [videoUrl]
  );

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "video/*": [] },
    onDrop,
    multiple: false,
  });

  const validateForm = () => {
    let newErrors: Record<string, string> = {};
    if (!workoutName) newErrors.workoutName = "Workout name is required*";
    if (!workoutTypeId) newErrors.workoutTypeId = "Workout type is required*";
    if (!subcategoryId) newErrors.category = "Sub-Category is required*";
    if (!levelId) newErrors.level = "Level is required*";
    if (!calories) newErrors.calories = "Calories burnt is required*";
    if (activeTab === 2 && !file) {
      newErrors.file = "File upload is required*";
    }

    if (activeTab === 1 && (!selectedMuscles || selectedMuscles.length === 0)) {
      newErrors.selectedMuscles = "At least add one muscle*";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createWorkout = () => {
    const formData = new FormData();
    formData.append("workoutName", workoutName);
    formData.append("categoryId", activeTab.toString());
    formData.append("subcategoryId", subcategoryId!.toString());
    formData.append("levelId", levelId!.toString());
    formData.append("caloriesBurnt", calories!.toString());
    formData.append("description", description || "");
    formData.append("workoutTypeId", workoutTypeId!.toString());
    formData.append("musclesTargeted", JSON.stringify(selectedMuscles));

    if (file instanceof File) {
      formData.append("file", file);
    }
    apiPost(API.CREATE_WORKOUT_API, formData, {
      "Content-Type": "multipart/form-data",
    })
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Workout uploaded successfully", "success");
          onClose();
          onCreate(data.data.workoutId);
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while uploading workout",
            "error"
          );
        }
      })
      .catch((error) => {
        showAlert(
          error.message || "Failed to upload workout. Please try again.",
          "error"
        );
      })
      .finally(() => setIsLoading(false));
  };

  const updateWorkout = () => {
    const formData = new FormData();
    formData.append("workoutId", workoutId!.toString());
    formData.append("workoutName", workoutName);
    formData.append("categoryId", categoryId!.toString());
    formData.append("subcategoryId", subcategoryId!.toString());
    formData.append("levelId", levelId!.toString());
    formData.append("caloriesBurnt", calories!.toString());
    formData.append("description", description || "");
    formData.append("workoutTypeId", workoutTypeId!.toString());
    formData.append("musclesTargeted", JSON.stringify(selectedMuscles));

    if (file instanceof File) {
      formData.append("file", file);
    }
    apiPut(`${API.UPDATE_WORKOUT_API}/${workoutId}`, formData, {
      "Content-Type": "multipart/form-data",
    })
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Workout updated successfully", "success");
          onClose();
          onCreate(data.data.workoutId);
        } else {
          showAlert(
            data.status.message ||
              "Unexpected error occurred while uploading workout",
            "error"
          );
        }
      })
      .catch((error) => {
        showAlert(
          error.message || "Failed to update workout. Please try again.",
          "error"
        );
      })
      .finally(() => setIsLoading(false));
  };

  const handleSubmit = () => {
    if (validateForm()) {
      if (editingMode) {
        setIsLoading(true);
        updateWorkout();
      } else {
        setIsLoading(true);
        createWorkout();
      }
    }
  };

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
        sx={{
          "& .MuiDialog-paper": {
            animation: `${fadeIn} 0.3s ease`,
          },
        }}
        className="add-workout-dialog"
      >
        <DialogTitle className="dialog-title">
          <Typography variant="h6">
            {editingMode ? "Update Workout" : "Add Workout"}
          </Typography>
          <IconButton onClick={onClose} className="close-button">
            <Close />
          </IconButton>
        </DialogTitle>

        <DialogContent className="dialog-content">
          <Box className="upload-container">
            {activeTab === 2 ? (
              <Box flex={1} sx={{ width: "50%" }}>
                <Typography fontWeight="bold" mb={3}>
                  Upload Video
                </Typography>
                <Box {...getRootProps()} className="file-upload-box">
                  <input {...getInputProps()} />
                  {videoUrl ? (
                    <Box className="video-container">
                      <Box
                        onClick={(e) => {
                          e.stopPropagation();
                          setVideoUrl(null);
                          setFile(null);
                        }}
                        className="remove-button"
                      >
                        ✕
                      </Box>
                      <video
                        key={videoUrl}
                        ref={videoRef}
                        controls
                        onClick={(e) => e.stopPropagation()}
                      >
                        <source src={videoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    </Box>
                  ) : (
                    <>
                      <img src={uploadGif} alt="Upload" />
                      <Box sx={{ width: "100%", textAlign: "center" }}>
                        <Typography fontSize={17} fontWeight={500}>
                          Click to upload
                        </Typography>
                        <Typography fontSize={14} color="textSecondary">
                          or drag & drop file here
                        </Typography>
                      </Box>
                      <Typography
                        fontSize={12}
                        color="textSecondary"
                        mt={1}
                        mb={3}
                      >
                        Supported format: <strong>MP4</strong> only.
                      </Typography>
                    </>
                  )}
                </Box>
                {errors.file && (
                  <Typography fontSize="13px" color="error" mt={2} ml={2}>
                    {errors.file}
                  </Typography>
                )}
              </Box>
            ) : (
              <Box className="svg-container">
                <IconButton
                  onClick={handlePrev}
                  disabled={currentSvgIndex === 0}
                >
                  <ArrowBackIos />
                </IconButton>

                <Box className="svg-display-box">{svgs[currentSvgIndex]}</Box>

                <IconButton
                  onClick={handleNext}
                  disabled={currentSvgIndex === svgs.length - 1}
                >
                  <ArrowForwardIos />
                </IconButton>
              </Box>
            )}

            <Box className="form-container">
              <FormControl fullWidth error={!!errors.level}>
                <InputLabel id="level-select-label">Level *</InputLabel>
                <Select
                  labelId="level-select-label"
                  id="level-select"
                  value={selectedLevel ? selectedLevel.name : ""}
                  label="Level"
                  fullWidth
                  required
                  onChange={(e) => {
                    const selectedId = levelOptions.find(
                      (level) => level.name === e.target.value
                    )?.id;

                    setLevelId(selectedId || undefined);
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      level: "",
                    }));
                  }}
                  error={!!errors.level}
                  sx={{
                    borderRadius: "0.5rem",
                  }}
                >
                  {levelOptions.map((level) => (
                    <MenuItem key={level.id} value={level.name}>
                      {level.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.level && (
                  <FormHelperText>{errors.level}</FormHelperText>
                )}
              </FormControl>
              <FormControl fullWidth error={!!errors.workoutTypeId}>
                <InputLabel id="workoutType-select-label">
                  Workout Type *
                </InputLabel>
                <Select
                  labelId="workoutType-select-label"
                  id="workoutType-select"
                  value={selectedWorkoutType ? selectedWorkoutType.type : ""}
                  label="Workout Type"
                  fullWidth
                  required
                  onChange={(e) => {
                    const selectedId = workoutType.find(
                      (workoutType) => workoutType.type === e.target.value
                    )?.id;

                    setWorkoutTypeId(selectedId || undefined);
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      workoutTypeId: "",
                    }));
                  }}
                  error={!!errors.workoutTypeId}
                  sx={{
                    borderRadius: "0.5rem",
                  }}
                >
                  {workoutType.map((workoutType) => (
                    <MenuItem key={workoutType.id} value={workoutType.type}>
                      {workoutType.type}
                    </MenuItem>
                  ))}
                </Select>
                {errors.workoutTypeId && (
                  <FormHelperText>{errors.workoutTypeId}</FormHelperText>
                )}
              </FormControl>
              <TextField
                label="Workout Name"
                fullWidth
                value={workoutName}
                autoComplete="off"
                onChange={(e) => {
                  setWorkoutName(e.target.value);
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    workoutName: "",
                  }));
                }}
                required
                error={!!errors.workoutName}
                helperText={errors.workoutName}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "0.5rem",
                  },
                }}
              />
              <FormControl fullWidth error={!!errors.category}>
                <InputLabel id="category-select-label">
                  Sub-Category *
                </InputLabel>
                <Select
                  labelId="category-select-label"
                  id="category-select"
                  value={selectedSubcategory ? selectedSubcategory.name : ""}
                  label="Sub-Category"
                  fullWidth
                  required
                  onChange={(e) => {
                    const selectedId = subcategories.find(
                      (subcategory) => subcategory.name === e.target.value
                    )?.id;

                    setSubcategoryId(selectedId || undefined);
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      category: "",
                    }));
                  }}
                  error={!!errors.category}
                  sx={{
                    borderRadius: "0.5rem",
                  }}
                >
                  {subcategories.map((subcategory) => (
                    <MenuItem key={subcategory.id} value={subcategory.name}>
                      {subcategory.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.category && (
                  <FormHelperText>{errors.category}</FormHelperText>
                )}
              </FormControl>

              <TextField
                label="Calories Burnt"
                type="text"
                fullWidth
                autoComplete="off"
                value={calories}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/[^0-9]/g, "");
                  setCalories(Number(numericValue));
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    calories: "",
                  }));
                }}
                error={!!errors.calories}
                helperText={errors.calories}
                required
                slotProps={{
                  htmlInput: {
                    pattern: "^[0-9]*$",
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "0.5rem",
                  },
                }}
              />

              {activeTab === 2 ? (
                <TextField
                  label="Description"
                  multiline
                  rows={4}
                  fullWidth
                  autoComplete="off"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "0.5rem",
                      overflow: "hidden",
                    },
                    "& .MuiInputBase-root": {
                      maxHeight: "9.3rem",
                      overflowY: "auto",
                    },
                  }}
                />
              ) : (
                <Box>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    Selected Muscles
                  </Typography>
                  {selectedMuscles.length > 0 && (
                    <Box className="chip-container">
                      {selectedMuscles.map((muscle, index) => (
                        <Chip
                          key={index}
                          label={muscle.name}
                          onClick={() => openMuscleModal(muscle.id)}
                          onDelete={() => removeMuscle(muscle.id)}
                          onMouseEnter={() => handleMouseEnter(muscle.id)}
                          onMouseLeave={handleMouseLeave}
                          className="chip"
                        />
                      ))}
                    </Box>
                  )}

                  {tempSelectedIds.length > 0 && (
                    <Button
                      variant="contained"
                      color="primary"
                      sx={{ mt: 1, borderRadius: 2 }}
                      onClick={addSelectedMuscles}
                    >
                      Add Muscles
                    </Button>
                  )}

                  {errors.selectedMuscles && (
                    <Typography
                      variant="body2"
                      color="error"
                      fontSize={12}
                      mt={1}
                      ml={1}
                    >
                      {errors.selectedMuscles}
                    </Typography>
                  )}
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions className="dialog-actions">
          <Button onClick={onClose} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            className="workout-create"
          >
            {editingMode ? "Update" : "Create"}
          </Button>
        </DialogActions>

        {isMuscleFieldsVisible && (
          <Modal open={isMuscleFieldsVisible} className="muscle-modal">
            <Box className="muscle-container">
              <IconButton
                sx={{ position: "absolute", top: 0, right: 0 }}
                onClick={() => {
                  if (
                    currentMuscle &&
                    selectedMuscles.some((m) => m.id === currentMuscle.id)
                  ) {
                    setIsMuscleFieldsVisible(false);
                  } else {
                    closeMuscleModal();
                  }
                }}
              >
                <Close />
              </IconButton>
              <Typography variant="h6">Muscle Details</Typography>

              <TextField
                label="Muscle Name"
                fullWidth
                autoComplete="off"
                value={currentMuscle?.name || ""}
                onChange={(e) => handleBenefitChange("name", e.target.value)}
                required
                error={!!errors.muscleName}
                helperText={errors.muscleName}
                sx={{
                  mt: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "0.5rem",
                  },
                }}
              />

              <TextField
                label="Muscle Benefit"
                fullWidth
                multiline
                rows={5}
                autoComplete="off"
                value={currentMuscle?.benefit || ""}
                onChange={(e) => handleBenefitChange("benefit", e.target.value)}
                required
                error={!!errors.muscleBenefit}
                helperText={errors.muscleBenefit}
                sx={{
                  mt: "1rem",
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "0.5rem",
                  },
                }}
              />

              <Box className="buttons-container">
                <Button
                  variant="outlined"
                  onClick={() => {
                    if (
                      currentMuscle &&
                      selectedMuscles.some((m) => m.id === currentMuscle.id)
                    ) {
                      setIsMuscleFieldsVisible(false);
                    } else {
                      closeMuscleModal();
                    }
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={
                    currentMuscle &&
                    selectedMuscles.find((m) => m.id === currentMuscle.id)
                      ? handleUpdateMuscle
                      : handleAddMuscle
                  }
                  className="muscle-create"
                >
                  {currentMuscle &&
                  selectedMuscles.find((m) => m.id === currentMuscle.id)
                    ? "Update"
                    : "Add"}
                </Button>
              </Box>
            </Box>
          </Modal>
        )}

        {isLoading && (
          <Box className="spinning-loader">
            <SpinningLoader />
          </Box>
        )}
      </Dialog>
    </Box>
  );
};

export default NewWorkout;
