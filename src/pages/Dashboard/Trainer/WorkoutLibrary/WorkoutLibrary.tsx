import React, { useState, useEffect, useRef } from "react";
import {
  AppBar,
  Tabs,
  Tab,
  TextField,
  Select,
  MenuItem,
  Button,
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  InputAdornment,
  Checkbox,
  SelectChangeEvent,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import NewWorkout from "../NewWorkout/NewWorkout";
import searchGif from "../../../../assets/media/gif/search.gif";
import weightLiftingGif from "../../../../assets/media/gif/weightlifting.gif";
import WorkoutDetails from "../WorkoutDetails/WorkoutDetails";
import { apiGet, apiPost } from "../../../../services/ApiServices";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import * as API from "../../../../constants/api";
import { useWorkoutContext } from "../../../../context/WorkoutContext";
import Loader from "../../../../components/Loader/Loader";
import "./WorkoutLibrary.scss";
import { useDebounce } from "use-debounce";
import PTMaleBackSvg from "../../../../components/Svg/PTMaleSvg/PTMaleBackSvg";
import PTMaleFrontSvg from "../../../../components/Svg/PTMaleSvg/PTMaleFrontSvg";
import { useDrag } from "react-dnd";

type Muscle = {
  id: string[];
  name: string;
  benefit: string;
};

const WorkoutLibrary: React.FC<{ topValue?: string }> = ({
  topValue = "4rem",
}) => {
  const [editCallback, setEditCallback] = useState<(() => void) | null>(null);
  const [workoutDetails, setWorkoutDetails] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [isWorkoutAvailable, setIsWorkoutAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const { subcategories, setSubcategories, levelOptions, categoryOptions } =
    useWorkoutContext();
  const [selectedLevels, setSelectedLevels] = useState<number[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<number[]>(
    []
  );
  const isFirstRender = useRef(true);
  const [workouts, setWorkouts] = useState<
    {
      id: number;
      name: string;
      levelId: number;
      fileUrl: string;
      musclesTargeted: Muscle[];
    }[]
  >([]);
  const [addNewWorkout, setAddNewWorkout] = useState(false);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<number | null>(
    null
  );
  const [openDetails, setOpenDetails] = useState(false);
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
    fetchSubcategories();
    fetchWorkouts(activeTab, [], []);
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchSearchedWorkouts(debouncedSearch, activeTab);
  }, [debouncedSearch]);

  const fetchSubcategories = () => {
    apiGet(API.GET_WORKOUT_SUB_CATEGORIES)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const subcategories: { id: number; name: string }[] =
            response?.data?.subcategories || [];

          if (subcategories.length) {
            setSubcategories(subcategories);
          } else {
            setSubcategories([]);
            showAlert("No subcategories found.", "info");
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
          "Failed to fetch subcategories. Please check your connection.",
          "error"
        );
      });
  };

  const fetchWorkouts = (
    categoryId: number,
    subcategoryIds: number[],
    levelIds: number[]
  ) => {
    setLoading(true);
    setIsWorkoutAvailable(true);
    const filters = {
      categoryId: categoryId,
      subcategoryIds: subcategoryIds,
      levelIds: levelIds,
    };

    apiPost(API.WORKOUT_API, filters)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const workouts: {
            id: number;
            name: string;
            levelId: number;
            fileUrl: string;
            musclesTargeted: Muscle[];
          }[] = response?.data?.workouts || [];

          if (workouts.length) {
            setWorkouts(workouts);
          } else {
            setWorkouts([]);
            setIsWorkoutAvailable(false);
          }
        } else {
          if (statusCode === 4002) {
            setWorkouts([]);
            setIsWorkoutAvailable(false);
          } else {
            setWorkouts([]);
            showAlert(
              message || "An unknown error occurred. Please try again later.",
              "error"
            );
          }
        }
      })
      .catch(() => {
        showAlert(
          "Failed to fetch workouts. Please check your connection.",
          "error"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const fetchSearchedWorkouts = (searchQuery: string, categoryId: number) => {
    setIsWorkoutAvailable(true);
    const url = `${API.SEARCH_WORKOUT_API}?search_query=${encodeURIComponent(
      searchQuery
    )}&categoryId=${categoryId}`;
    apiGet(url, {
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    })
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const workouts = response?.data?.workouts || [];
          if (workouts.length) {
            setWorkouts(workouts);
          } else {
            setWorkouts([]);
            setIsWorkoutAvailable(false);
          }
        } else {
          if (statusCode === 4002) {
            setWorkouts([]);
            setIsWorkoutAvailable(false);
          } else {
            setWorkouts([]);
            showAlert(
              message || "An unknown error occurred. Please try again later.",
              "error"
            );
          }
        }
      })
      .catch(() => {
        showAlert(
          "Failed to fetch workouts. Please check your connection.",
          "error"
        );
      });
  };

  const handleLevelChange = (event: SelectChangeEvent<number[]>) => {
    const value = event.target.value as number[];
    setSelectedLevels(value);
    fetchWorkouts(activeTab, selectedSubcategories, value);
  };

  const handleSubcategoryChange = (event: SelectChangeEvent<number[]>) => {
    const value = event.target.value as number[];
    setSelectedSubcategories(value);
    fetchWorkouts(activeTab, value, selectedLevels);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    setWorkouts([]);
    fetchWorkouts(newValue, selectedSubcategories, selectedLevels);
  };

  const handleOpenDetails = (workoutId: number) => {
    setSelectedWorkoutId(workoutId);
    setOpenDetails(true);
  };

  const handleEditWorkout = (workoutDetails:any, callback:any) => {
    setOpenDetails(false);
    setWorkoutDetails(workoutDetails);
    setAddNewWorkout(true);

    if (callback && typeof callback === "function") {
      setEditCallback(() => callback);
    }
  };

  const handleDeleteWorkout = () => {
    setOpenDetails(false);
    fetchWorkouts(activeTab, selectedSubcategories, selectedLevels);
  };

  const handleCreateWorkout = (workoutId: number) => {
    fetchWorkouts(activeTab, selectedSubcategories, selectedLevels);
 if (editCallback) {
      editCallback();
    }
    handleOpenDetails(workoutId);
  };

  const getClickedPaths = (
    musclesTargeted: string | Muscle[]
  ): Record<string, boolean> => {
    try {
      const parsedMuscles: Muscle[] =
        typeof musclesTargeted === "string"
          ? JSON.parse(musclesTargeted)
          : musclesTargeted;

      if (!Array.isArray(parsedMuscles)) {
        return {};
      }
      return parsedMuscles.reduce((acc, muscle) => {
        muscle.id.forEach((id) => {
          acc[id] = true;
        });
        return acc;
      }, {} as Record<string, boolean>);
    } catch (error) {
      return {};
    }
  };

  const ITEM_TYPE = "WORKOUT";

  const DraggableWorkoutCard = ({ workout }: { workout: any }) => {
    const [{ isDragging }, drag] = useDrag(() => ({
      type: ITEM_TYPE,
      item: { workout, activeTab },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }));

    return (
      <Box
        ref={drag}
        sx={{
          flex: "1 1 calc(25% - 16px)",
          minWidth: "200px",
          maxWidth: "400px",
          opacity: isDragging ? 0.5 : 1,
          cursor: "grab",
        }}
      >
        <Card
          className="workout-card"
          onClick={() => handleOpenDetails(workout.id)}
        >
          <CardContent className="card-content">
            <Box className="card-title">
              <Typography variant="h6">{workout.name}</Typography>

              {workout.levelId &&
                (() => {
                  const level = levelOptions.find(
                    (l) => l.id === workout.levelId
                  );
                  return level ? (
                    <Box className="workout-level">
                      <Box
                        sx={{
                          "backgroundColor": level.color,
                        }}
                        className="level-indicator"
                      />
                      <Typography variant="body2" fontSize={12}>
                        {level.name}
                      </Typography>
                    </Box>
                  ) : null;
                })()}
            </Box>
            <Box className="workout-preview">
              {activeTab === 2 ? (
                <Box
                  component="video"
                  src={workout.fileUrl}
                  controls
                  className="workout-video"
                />
              ) : (
                <Box className="workout-svg">
                  <PTMaleFrontSvg
                    clickedPaths={getClickedPaths(workout.musclesTargeted)}
                  />
                  <PTMaleBackSvg
                    clickedPaths={getClickedPaths(workout.musclesTargeted)}
                  />
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Box>
    );
  };

  return (
    <Box className="workout-library-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="sticky-header" sx={{ top: topValue }}>
        <Box className="header-title">
          <Typography variant="h5" className="title-text">
            Workout Library
          </Typography>
          <img
            src={weightLiftingGif}
            alt="weightLifting"
            className="title-icon"
          />
        </Box>

        <AppBar position="static" color="default" className="category-tabs">
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            TabIndicatorProps={{ style: { display: "none" } }}
            variant="fullWidth"
            sx={{
              ".MuiTab-root": {
                backgroundColor: "#ffffff",
                transition: "background-color 0.3s",
                borderRadius: "0.4rem",
              },
              ".Mui-selected": {
                color: "#dc362e",
                borderRadius: "0.4rem",
                border: "0.063rem solid #dc362e",
              },
            }}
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

        <Box className="filter-section">
          <TextField
            placeholder="Search workouts..."
            variant="outlined"
            size="small"
            fullWidth
            autoComplete="off"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
            inputProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="search-icon" />
                  </InputAdornment>
                ),
                endAdornment: search && (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setSearch("")}>
                      <Close />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: { borderRadius: 2 },
              },
            }}
          />

          <Select
            multiple
            value={selectedLevels}
            onChange={handleLevelChange}
            displayEmpty
            size="small"
            sx={{
              borderRadius: 2,
            }}
            className="multi-select"
            renderValue={(selected) =>
              selected.length > 0
                ? selected
                    .map((id) => {
                      const level = levelOptions.find(
                        (option) => option.id === id
                      );
                      return level ? level.name : "";
                    })
                    .join(", ")
                : "Level"
            }
          >
            {levelOptions.map(({ id, name }) => (
              <MenuItem key={id} value={id}>
                <Checkbox checked={selectedLevels.includes(id)} />
                {name}
              </MenuItem>
            ))}
          </Select>

          <Select
            multiple
            value={selectedSubcategories}
            onChange={handleSubcategoryChange}
            displayEmpty
            size="small"
            renderValue={(selected) => {
              return selected.length > 0
                ? selected
                    .map(
                      (id) =>
                        subcategories.find((subcat) => subcat.id === id)?.name
                    )
                    .join(", ")
                : "Subcategory";
            }}
            sx={{
              borderRadius: 2,
            }}
            className="multi-select"
          >
            {subcategories.map((subcategory) => (
              <MenuItem key={subcategory.id} value={subcategory.id}>
                <Checkbox
                  checked={selectedSubcategories.includes(subcategory.id)}
                />
                {subcategory.name}
              </MenuItem>
            ))}
          </Select>

          <Button
            variant="contained"
            sx={{ borderRadius: 2, backgroundColor: "#dc362e" }}
            onClick={() => setAddNewWorkout(true)}
          >
            Add
          </Button>

          {addNewWorkout && (
            <NewWorkout
              open={addNewWorkout}
              onClose={() => {
                setAddNewWorkout(false);
                setWorkoutDetails(undefined);
              }}
              onCreate={handleCreateWorkout}
              activeTab={activeTab}
              workoutDetails={workoutDetails}
            />
          )}
        </Box>
      </Box>

      <Box
        sx={{
          msOverflowStyle: "none",
        }}
        className="content-section"
      >
        {loading ? (
          <Box className="loading-container">
            <Loader />
          </Box>
        ) : !isWorkoutAvailable ? (
          <Box className="no-workout-container">
            <Typography variant="h6" color="textSecondary">
              No workouts available.
            </Typography>
          </Box>
        ) : (
          <Box
            display="flex"
            flexWrap="wrap"
            gap={2}
            sx={{
              width: "100%",
              justifyContent: "flex-start",
            }}
          >
            {workouts.map((workout) => (
              <DraggableWorkoutCard key={workout.id} workout={workout} />
            ))}
          </Box>
        )}

        <WorkoutDetails
          open={openDetails}
          onClose={() => setOpenDetails(false)}
          workoutId={selectedWorkoutId}
          onEdit={handleEditWorkout}
          onDelete={handleDeleteWorkout}
        />
      </Box>
    </Box>
  );
};

export default WorkoutLibrary;
