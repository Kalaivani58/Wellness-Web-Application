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
} from "@mui/material";
import { Close } from "@mui/icons-material";
import { keyframes } from "@mui/system";
import uploadGif from "../../../../assets/media/gif/upload.gif";
import { useDropzone } from "react-dropzone";
import { useWorkoutContext } from "../../../../context/WorkoutContext";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import { apiPost, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import "./NewWorkout.scss";
import SpinningLoader from "../../../../components/SpinningLoader/SpinningLoader";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
`;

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
    musclesTargeted: string[];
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
  const [levelId, setLevelId] = useState<number>();
  const [calories, setCalories] = useState<number>();
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { subcategories, levelOptions } = useWorkoutContext();
  const [editingMode, setEditingMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const selectedSubcategory = subcategories.find(
    (subcategory) => subcategory.id === subcategoryId
  );
  const selectedLevel = levelOptions.find((level) => level.id === levelId);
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
      setLevelId(workoutDetails.levelId);
      setCalories(workoutDetails.caloriesBurnt);
      setDescription(workoutDetails.description);
      if (workoutDetails.fileUrl) {
        setVideoUrl(workoutDetails.fileUrl);
        fetchVideoFile(workoutDetails.fileUrl);
      }
      setEditingMode(true);
    } else {
      setEditingMode(false);
    }
  }, [workoutDetails]);

  const validateForm = () => {
    let newErrors: Record<string, string> = {};
    if (!workoutName) newErrors.workoutName = "Workout name is required*";
    if (!subcategoryId) newErrors.category = "Sub-Category is required*";
    if (!levelId) newErrors.level = "Level is required*";
    if (!calories) newErrors.calories = "Calories burnt is required*";
    if (!file) newErrors.file = "File upload is required*";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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

  const updateWorkout = () => {
    const formData = new FormData();
    formData.append("workoutId", workoutId!.toString());
    formData.append("workoutName", workoutName);
    formData.append("categoryId", categoryId!.toString());
    formData.append("subcategoryId", subcategoryId!.toString());
    formData.append("levelId", levelId!.toString());
    formData.append("caloriesBurnt", calories!.toString());
    formData.append("description", description || "");
    formData.append("musclesTargeted", JSON.stringify([]));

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

  const createWorkout = () => {
    const formData = new FormData();
    formData.append("workoutName", workoutName);
    formData.append("categoryId", activeTab.toString());
    formData.append("subcategoryId", subcategoryId!.toString());
    formData.append("levelId", levelId!.toString());
    formData.append("caloriesBurnt", calories!.toString());
    formData.append("description", description || "");
    formData.append("musclesTargeted", JSON.stringify([]));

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
            <Box flex={1} sx={{ width: "50%" }}>
              <Typography fontWeight="bold" mb={3}>
                Upload{" "}
                {activeTab === 2 || categoryId === 2 ? "Video" : "3D Model"}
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

            <Box className="form-container">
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
                    pattern: "^[0-9]*$", // Regex pattern to allow only numbers (positive integers)
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "0.5rem",
                  },
                }}
              />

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
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ padding: "1rem 1.5rem", gap: "1rem" }}>
          <Button onClick={onClose} variant="outlined" sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{
              borderRadius: 2,
              backgroundColor: "#dc362e",
            }}
          >
            {editingMode ? "Update" : "Create"}
          </Button>
        </DialogActions>

        {isLoading && (
          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1400,
            }}
          >
            <SpinningLoader />
          </Box>
        )}
      </Dialog>
    </Box>
  );
};

export default NewWorkout;
