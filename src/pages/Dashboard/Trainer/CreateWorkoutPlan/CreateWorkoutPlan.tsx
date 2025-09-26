import React, { useState, useEffect } from "react";
import {
  Button,
  TextField,
  Box,
  Typography,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CloseIcon from "@mui/icons-material/Close";
import PTMaleBackSvg from "../../../../components/Svg/PTMaleSvg/PTMaleBackSvg";
import PTMaleFrontSvg from "../../../../components/Svg/PTMaleSvg/PTMaleFrontSvg";
import { useDrop } from "react-dnd";
import { useWorkoutContext } from "../../../../context/WorkoutContext";
import {
  LocalizationProvider,
  TimePicker,
  DatePicker,
} from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { InputBaseComponentProps } from "@mui/material/InputBase";
import utc from "dayjs/plugin/utc";
import {
  convertDayjsToTimestamp,
  getStartOfDayTimestamp,
} from "../../../../utils/TimeUtils";
import { apiGet, apiPost, apiPut } from "../../../../services/ApiServices";
import CustomAlert from "../../../../components/Alert/CustomAlert";
import * as API from "../../../../constants/api";
import { useUserContext } from "../../../../context/UserContext";
import SpinningLoader from "../../../../components/SpinningLoader/SpinningLoader";
import "./CreateWorkoutPlan.scss";

dayjs.extend(utc);

interface Milestone {
  id: number;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  workoutDays: WorkoutDay[];
}

interface WorkoutDay {
  id: number;
  sessionStartTime: Dayjs | null;
  sessionEndTime: Dayjs | null;
  workouts: WorkoutDetail[];
}

interface WorkoutDetail {
  id: number;
  name: string;
  reps: number | null;
  sets: number | null;
  weight: number | null;
  workout: Workout;
  activeTab: number;
}

interface Workout {
  id: number;
  name: string;
  levelId: number;
  fileUrl: string;
  musclesTargeted: Muscle[];
}

interface Muscle {
  id: string[];
  name: string;
  benefit: string;
}

interface DroppedWorkoutItem {
  workout: Workout;
  activeTab: number;
}

interface Client {
  id: number;
  name: string;
  shortTermGoal: string;
  longTermGoal: string;
}

interface CreateWorkoutPlanProps {
  activeTab?: number;
  workoutPlanId?: number | null;
  OnCreate?: (workoutPlanId: number | null) => void;
  onCancel?: () => void;
}

interface WorkoutDetailErrors {
  [workoutId: number]: {
    reps?: string;
    sets?: string;
    weight?: string;
  };
}

interface WorkoutDayErrors {
  [dayId: number]: {
    sessionStartTime?: string;
    sessionEndTime?: string;
    workoutDropBox?: string;
    workouts?: Record<number, WorkoutDetailErrors[number]>;
  };
}

interface MilestoneErrors {
  [milestoneId: number]: {
    startDate?: string;
    endDate?: string;
    workoutDays?: Record<number, WorkoutDayErrors[number]>;
  };
}

interface ValidationErrors {
  clientId?: string;
  planDuration?: string;
  workoutPlanName?: string;
  sessionStartTime?: string;
  sessionEndTime?: string;
  milestoneCount?: string;
  milestones?: MilestoneErrors;
}

const CreateWorkoutPlan: React.FC<CreateWorkoutPlanProps> = ({
  activeTab,
  workoutPlanId,
  OnCreate,
  onCancel,
}) => {
  const { roleId } = useUserContext();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [goal, setGoal] = useState("");
  const [planDuration, setPlanDuration] = useState<number | "">("");
  const [sessionStartTime, setSessionStartTime] = useState<Dayjs | null>(null);
  const [sessionEndTime, setSessionEndTime] = useState<Dayjs | null>(null);
  const [workoutPlanName, setWorkoutPlanName] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<number | "">("");
  const today = dayjs();
  const { categoryOptions } = useWorkoutContext();
  const [expandedWorkout, setExpandedWorkout] = useState<number | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [clientsLoading, setClientsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isPlanLoading, setIsPlanLoading] = useState(false);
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

  const handleApplyToAll = (field: "sessionStartTime" | "sessionEndTime") => {
    setMilestones((prevMilestones) =>
      prevMilestones.map((milestone) => ({
        ...milestone,
        workoutDays: milestone.workoutDays.map((day) => ({
          ...day,
          [field]:
            field === "sessionStartTime" ? sessionStartTime : sessionEndTime,
        })),
      }))
    );
  };

  const addMilestone = () => {
    setMilestones((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        startDate: null,
        endDate: null,
        goal: "",
        workoutDays: [],
      },
    ]);
  };

  const updateMilestone = (
    id: number,
    field: "startDate" | "endDate",
    value: Dayjs | null
  ) => {
    setMilestones((prev) =>
      prev.map((milestone, index) => {
        if (milestone.id !== id) return milestone;

        let updatedMilestone = { ...milestone, [field]: value };
        const prevMilestone = index > 0 ? prev[index - 1] : null;

        if (
          field === "startDate" &&
          prevMilestone &&
          value &&
          value.isBefore(prevMilestone.endDate, "day")
        ) {
          setFieldError(
            "startDate",
            "Start date cannot be before the previous milestone’s end date.",
            id
          );
          return milestone;
        } else {
          clearFieldError("startDate", id);
        }

        if (field === "endDate" && !updatedMilestone.startDate) {
          setFieldError("endDate", "Select a start date first.", id);
          return milestone;
        } else {
          clearFieldError("endDate", id);
        }

        if (
          updatedMilestone.startDate &&
          updatedMilestone.endDate &&
          updatedMilestone.endDate.diff(updatedMilestone.startDate, "day") < 10
        ) {
          setFieldError(
            "endDate",
            "The milestone should be at least 10 days long.",
            id
          );
          return milestone;
        } else {
          clearFieldError("endDate", id);
        }

        const lastMilestone = prev[prev.length - 1];
        const maxEndDate = dayjs().add(Number(planDuration), "month");

        if (
          field === "endDate" &&
          lastMilestone?.id === id &&
          value &&
          value.isAfter(maxEndDate, "day")
        ) {
          setFieldError(
            "endDate",
            `End date should not exceed ${planDuration} months from today.`,
            id
          );
          return milestone;
        } else {
          clearFieldError("endDate", id);
        }

        if (updatedMilestone.startDate && updatedMilestone.endDate) {
          const start = updatedMilestone.startDate.toDate();
          const end = updatedMilestone.endDate.toDate();
          const dayCount = Math.ceil(
            (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
          );

          updatedMilestone.workoutDays = Array.from(
            { length: dayCount },
            (_, i) => ({
              id: i + 1,
              sessionStartTime: null,
              sessionEndTime: null,
              workouts: [],
            })
          );
        }

        return updatedMilestone;
      })
    );
  };

  const removeMilestone = (idToRemove: number) => {
    setMilestones((prev) =>
      prev
        .filter((milestone) => milestone.id !== idToRemove)
        .map((milestone, index) => ({
          ...milestone,
          id: index + 1,
        }))
    );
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

  const setFieldError = (
    field:
      | keyof ValidationErrors
      | keyof MilestoneErrors[number]
      | keyof WorkoutDayErrors[number]
      | keyof WorkoutDetailErrors[number],
    message: string,
    milestoneId?: number,
    dayId?: number,
    workoutId?: number
  ) => {
    setErrors((prev) => {
      const updatedErrors = { ...prev };

      if (milestoneId === undefined) {
        return { ...updatedErrors, [field as keyof ValidationErrors]: message };
      }

      if (dayId === undefined) {
        return {
          ...updatedErrors,
          milestones: {
            ...updatedErrors.milestones,
            [milestoneId]: {
              ...updatedErrors.milestones?.[milestoneId],
              [field as keyof MilestoneErrors[number]]: message,
            },
          },
        };
      }

      if (workoutId === undefined) {
        return {
          ...updatedErrors,
          milestones: {
            ...updatedErrors.milestones,
            [milestoneId]: {
              ...updatedErrors.milestones?.[milestoneId],
              workoutDays: {
                ...updatedErrors.milestones?.[milestoneId]?.workoutDays,
                [dayId]: {
                  ...updatedErrors.milestones?.[milestoneId]?.workoutDays?.[
                  dayId
                  ],
                  [field as keyof WorkoutDayErrors[number]]: message,
                },
              },
            },
          },
        };
      }

      return {
        ...updatedErrors,
        milestones: {
          ...updatedErrors.milestones,
          [milestoneId]: {
            ...updatedErrors.milestones?.[milestoneId],
            workoutDays: {
              ...updatedErrors.milestones?.[milestoneId]?.workoutDays,
              [dayId]: {
                ...updatedErrors.milestones?.[milestoneId]?.workoutDays?.[
                dayId
                ],
                workouts: {
                  ...updatedErrors.milestones?.[milestoneId]?.workoutDays?.[
                    dayId
                  ]?.workouts,
                  [workoutId]: {
                    ...updatedErrors.milestones?.[milestoneId]?.workoutDays?.[
                      dayId
                    ]?.workouts?.[workoutId],
                    [field as keyof WorkoutDetailErrors[number]]: message,
                  },
                },
              },
            },
          },
        },
      };
    });
  };

  const clearFieldError = (
    field:
      | keyof ValidationErrors
      | keyof MilestoneErrors[number]
      | keyof WorkoutDayErrors[number]
      | keyof WorkoutDetailErrors[number],
    milestoneId?: number,
    dayId?: number,
    workoutId?: number
  ) => {
    setErrors((prev) => {
      const updatedErrors = { ...prev };

      if (milestoneId === undefined) {
        delete updatedErrors[field as keyof ValidationErrors];
        return updatedErrors;
      }

      if (dayId === undefined) {
        if (
          updatedErrors.milestones?.[milestoneId]?.[
          field as keyof MilestoneErrors[number]
          ]
        ) {
          delete updatedErrors.milestones[milestoneId][
            field as keyof MilestoneErrors[number]
          ];
        }
      } else if (workoutId === undefined) {
        if (
          updatedErrors.milestones?.[milestoneId]?.workoutDays?.[dayId]?.[
          field as keyof WorkoutDayErrors[number]
          ]
        ) {
          delete updatedErrors.milestones[milestoneId].workoutDays[dayId][
            field as keyof WorkoutDayErrors[number]
          ];
        }
      } else {
        if (
          updatedErrors.milestones?.[milestoneId]?.workoutDays?.[dayId]
            ?.workouts?.[workoutId]?.[
          field as keyof WorkoutDetailErrors[number]
          ]
        ) {
          delete updatedErrors.milestones[milestoneId].workoutDays[dayId]
            .workouts[workoutId][field as keyof WorkoutDetailErrors[number]];

          if (
            Object.keys(
              updatedErrors.milestones[milestoneId].workoutDays[dayId].workouts[
              workoutId
              ]
            ).length === 0
          ) {
            delete updatedErrors.milestones[milestoneId].workoutDays[dayId]
              .workouts[workoutId];
          }
          if (
            Object.keys(
              updatedErrors.milestones[milestoneId].workoutDays[dayId].workouts
            ).length === 0
          ) {
            delete updatedErrors.milestones[milestoneId].workoutDays[dayId]
              .workouts;
          }
        }
      }

      if (dayId !== undefined) {
        if (
          updatedErrors.milestones?.[milestoneId]?.workoutDays?.[dayId] &&
          Object.keys(updatedErrors.milestones[milestoneId].workoutDays[dayId])
            .length === 0
        ) {
          delete updatedErrors.milestones[milestoneId].workoutDays[dayId];
        }
        if (
          updatedErrors.milestones?.[milestoneId]?.workoutDays &&
          Object.keys(updatedErrors.milestones[milestoneId].workoutDays)
            .length === 0
        ) {
          delete updatedErrors.milestones[milestoneId].workoutDays;
        }
      }

      if (
        updatedErrors.milestones?.[milestoneId] &&
        Object.keys(updatedErrors.milestones[milestoneId]).length === 0
      ) {
        delete updatedErrors.milestones[milestoneId];
      }

      return updatedErrors;
    });
  };

  const DropArea = ({
    milestoneId,
    dayId,
  }: {
    milestoneId: number;
    dayId: number;
  }) => {
    const [{ isOver }, drop] = useDrop<
      DroppedWorkoutItem,
      void,
      { isOver: boolean }
    >({
      accept: "WORKOUT",
      drop: (item) => {
        if (item.activeTab !== activeTab) {
          setFieldError(
            "workoutDropBox",
            "You can't drop a general workout in a personal training plan or vice versa.",
            milestoneId,
            dayId
          );
          return;
        }

        setMilestones((prevMilestones) =>
          prevMilestones.map((milestone) =>
            milestone.id === milestoneId
              ? {
                ...milestone,
                workoutDays: milestone.workoutDays.map((day) =>
                  day.id === dayId
                    ? {
                      ...day,
                      workouts: day.workouts.some(
                        (w) => w.id === item.workout.id
                      )
                        ? day.workouts
                        : [
                          ...day.workouts,
                          {
                            id: item.workout.id,
                            name: item.workout.name,
                            reps: null,
                            sets: null,
                            weight: null,
                            workout: item.workout,
                            activeTab: item.activeTab,
                          },
                        ],
                    }
                    : day
                ),
              }
              : milestone
          )
        );

        clearFieldError("workoutDropBox", milestoneId, dayId);
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    });

    const handleInputChange = (
      workoutId: number,
      field: keyof WorkoutDetailErrors[number],
      value: string
    ) => {
      if (!/^\d*$/.test(value)) {
        setFieldError(
          field,
          `Invalid ${field}. Only numbers are allowed.`,
          milestoneId,
          dayId,
          workoutId
        );
        return;
      }

      if (value.trim() !== "") {
        clearFieldError(field, milestoneId, dayId, workoutId);

        setMilestones((prevMilestones) =>
          prevMilestones.map((milestone) =>
            milestone.id === milestoneId
              ? {
                ...milestone,
                workoutDays: milestone.workoutDays.map((day) =>
                  day.id === dayId
                    ? {
                      ...day,
                      workouts: day.workouts.map((workout) =>
                        workout.id === workoutId
                          ? { ...workout, [field]: Number(value) }
                          : workout
                      ),
                    }
                    : day
                ),
              }
              : milestone
          )
        );
      }
    };

    const handleRemoveWorkout = (workoutId: number) => {
      setMilestones((prevMilestones) =>
        prevMilestones.map((milestone) =>
          milestone.id === milestoneId
            ? {
              ...milestone,
              workoutDays: milestone.workoutDays.map((day) =>
                day.id === dayId
                  ? {
                    ...day,
                    workouts: day.workouts.filter(
                      (w) => w.id !== workoutId
                    ),
                  }
                  : day
              ),
            }
            : milestone
        )
      );

      clearFieldError("reps", milestoneId, dayId, workoutId);
      clearFieldError("sets", milestoneId, dayId, workoutId);
      clearFieldError("weight", milestoneId, dayId, workoutId);
    };

    const milestone = milestones.find((m) => m.id === milestoneId);
    const currentDay = milestone?.workoutDays.find((d) => d.id === dayId);

    return (
      <Box>
        <Box
          ref={drop}
          sx={{
            border: errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
              ?.workoutDropBox
              ? `2px dashed #d32f2f`
              : `2px dashed gray`,
            backgroundColor: isOver ? "#e0e0e0" : "#f9f9f9",
          }}
          className="drop-area"
        >
          {currentDay?.workouts.length === 0 ? (
            <Typography variant="body1" color="gray">
              Drop Workout Here
            </Typography>
          ) : (
            <Box className="dropped-workout-box">
              {currentDay?.workouts.map((item) => (
                <Box key={item.id}>
                  {item.workout.fileUrl ? (
                    <Box
                      sx={{
                        width: 150,
                      }}
                      className="dropped-workout"
                    >
                      <Typography variant="caption" color="white">
                        {item.name}
                      </Typography>
                      <Box
                        component="video"
                        src={item.workout.fileUrl}
                        controls
                        className="video"
                      />
                    </Box>
                  ) : item.workout.musclesTargeted?.length > 0 ? (
                    <Box
                      sx={{
                        width: 100,
                      }}
                      className="dropped-workout"
                    >
                      <Typography variant="caption" color="white">
                        {item.name}
                      </Typography>
                      <Box className="svg-box">
                        <PTMaleFrontSvg
                          clickedPaths={getClickedPaths(
                            item.workout.musclesTargeted
                          )}
                        />
                        <PTMaleBackSvg
                          clickedPaths={getClickedPaths(
                            item.workout.musclesTargeted
                          )}
                        />
                      </Box>
                    </Box>
                  ) : (
                    <Typography variant="body2">
                      No Preview Available
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
          ?.workoutDropBox && (
            <Typography variant="body2" className="error-text" mt={1}>
              {errors.milestones[milestoneId].workoutDays[dayId].workoutDropBox}
            </Typography>
          )}

        {currentDay?.workouts.map((workout) => (
          <Accordion
            key={workout.id}
            sx={{ mt: 2 }}
            expanded={expandedWorkout === workout.id}
            onChange={() =>
              setExpandedWorkout(
                expandedWorkout === workout.id ? null : workout.id
              )
            }
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">{workout.name}</Typography>
              <IconButton
                onClick={() => handleRemoveWorkout(workout.id)}
                sx={{ ml: "auto" }}
              >
                <CloseIcon color="error" />
              </IconButton>
            </AccordionSummary>
            <AccordionDetails>
              <TextField
                label="Reps"
                fullWidth
                sx={{ my: 1 }}
                value={workout.reps}
                required
                onChange={(e) =>
                  handleInputChange(workout.id, "reps", e.target.value)
                }
                error={
                  !!errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
                    ?.workouts?.[workout.id]?.reps
                }
                helperText={
                  errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
                    ?.workouts?.[workout.id]?.reps || ""
                }
              />

              <TextField
                label="Sets"
                fullWidth
                sx={{ my: 1 }}
                value={workout.sets}
                required
                onChange={(e) =>
                  handleInputChange(workout.id, "sets", e.target.value)
                }
                error={
                  !!errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
                    ?.workouts?.[workout.id]?.sets
                }
                helperText={
                  errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
                    ?.workouts?.[workout.id]?.sets || ""
                }
              />

              <TextField
                label="Weight"
                fullWidth
                sx={{ my: 1 }}
                value={workout.weight}
                required
                onChange={(e) =>
                  handleInputChange(workout.id, "weight", e.target.value)
                }
                error={
                  !!errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
                    ?.workouts?.[workout.id]?.weight
                }
                helperText={
                  errors?.milestones?.[milestoneId]?.workoutDays?.[dayId]
                    ?.workouts?.[workout.id]?.weight || ""
                }
              />
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    );
  };

  const CustomInputComponent = React.forwardRef<
    HTMLInputElement,
    InputBaseComponentProps
  >((props, ref) => {
    const { value, ...rest } = props;

    const formatDate = (date: any): string => {
      if (!date) return "";
      const d = new Date(date);
      if (isNaN(d.getTime())) return "";
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const formattedValue = value ? formatDate(value) : "";

    return <input ref={ref} {...rest} value={formattedValue} />;
  });

  const fetchCustomersByTrainer = () => {
    if (clientsLoading) return;
    setClientsLoading(true);
    const categoryBoolean = activeTab === 1 ? 1 : 0;
    apiGet(API.getClientsOfTrainer(roleId, categoryBoolean))
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const customers = response?.data;

          setClients(customers);
        } else {
          setClients([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setClients([]);
        showAlert(
          "Error occurred while fetching customers. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setClientsLoading(false);
      });
  };

  const fetchWorkoutPlan = (planId: number) => {
    setIsPlanLoading(true);
    apiGet(`${API.GET_WORKOUT_PLAN_INFO_API}/${planId}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          setMilestonesFromApi(response.data);
        } else {
          showAlert(message || "Failed to fetch workout plan.", "error");
        }
      })
      .catch(() => {
        showAlert(
          "An error occurred while fetching the workout plan. Please try again later.",
          "error"
        );
      })
      .finally(() => {
        setIsPlanLoading(false);
      });
  };

  useEffect(() => {
    fetchCustomersByTrainer();
    if (workoutPlanId) {
      fetchWorkoutPlan(workoutPlanId);
    }
  }, []);

  const handleClientChange = (event: any) => {
    const clientId = event.target.value;
    setSelectedClientId(clientId);

    const client = clients.find((c) => c.id === clientId) || null;
    setGoal(client?.longTermGoal || "");
    clearFieldError("clientId");
  };

  const validateWorkoutPlan = () => {
    let isValid = true;
    setErrors({});
    if (!selectedClientId) {
      setFieldError("clientId", "Client name is required*");
      isValid = false;
    }
    if (!workoutPlanName) {
      setFieldError("workoutPlanName", "Plan name is required*");
      isValid = false;
    }
    if (!planDuration) {
      setFieldError("planDuration", "Plan duration is required*");
      isValid = false;
    }
    if (!sessionStartTime) {
      setFieldError("sessionStartTime", "Session start time is required*");
      isValid = false;
    }
    if (!sessionEndTime) {
      setFieldError("sessionEndTime", "Session end time is required*");
      isValid = false;
    }
    if (!milestones || milestones.length === 0) {
      setFieldError(
        "milestoneCount",
        "Adding at least one milestone is required*"
      );
      isValid = false;
    } else {
      milestones.forEach((milestone) => {
        let hasMilestoneError = false;
        if (!milestone.startDate) {
          setFieldError("startDate", "Start date is required*", milestone.id);
          isValid = false;
          hasMilestoneError = true;
        }
        if (!milestone.endDate) {
          setFieldError("endDate", "End date is required*", milestone.id);
          isValid = false;
          hasMilestoneError = true;
        }
        if (!milestone.workoutDays || milestone.workoutDays.length === 0) {
          setFieldError(
            "workoutDropBox",
            "At least one workout must be added*",
            milestone.id
          );
          isValid = false;
        } else {
          milestone.workoutDays.forEach((day) => {
            let hasWorkoutDayError = false;

            if (!day.sessionStartTime) {
              setFieldError(
                "sessionStartTime",
                "Start time is required*",
                milestone.id,
                day.id
              );
              isValid = false;
              hasWorkoutDayError = true;
            }
            if (!day.sessionEndTime) {
              setFieldError(
                "sessionEndTime",
                "End time is required*",
                milestone.id,
                day.id
              );
              isValid = false;
              hasWorkoutDayError = true;
            }

            if (!day.workouts || day.workouts.length === 0) {
              setFieldError(
                "workoutDropBox",
                "At least one workout must be added*",
                milestone.id,
                day.id
              );
              isValid = false;
              hasWorkoutDayError = true;
            } else {
              day.workouts.forEach((workout) => {
                let hasWorkoutError = false;

                if (workout.reps === null) {
                  setFieldError(
                    "reps",
                    "Reps are required*",
                    milestone.id,
                    day.id,
                    workout.id
                  );
                  isValid = false;
                  hasWorkoutError = true;
                }
                if (workout.sets === null) {
                  setFieldError(
                    "sets",
                    "Sets are required*",
                    milestone.id,
                    day.id,
                    workout.id
                  );
                  isValid = false;
                  hasWorkoutError = true;
                }
                if (workout.weight === null) {
                  setFieldError(
                    "weight",
                    "Weight is required*",
                    milestone.id,
                    day.id,
                    workout.id
                  );
                  isValid = false;
                  hasWorkoutError = true;
                }
                if (!hasWorkoutError) {
                  clearFieldError("reps", milestone.id, day.id, workout.id);
                  clearFieldError("sets", milestone.id, day.id, workout.id);
                  clearFieldError("weight", milestone.id, day.id, workout.id);
                }
              });
            }

            if (!hasWorkoutDayError) {
              clearFieldError("sessionStartTime", milestone.id, day.id);
              clearFieldError("sessionEndTime", milestone.id, day.id);
              clearFieldError("workoutDropBox", milestone.id, day.id);
            }
          });
        }

        if (!hasMilestoneError) {
          clearFieldError("startDate", milestone.id);
          clearFieldError("endDate", milestone.id);
        }
      });
    }

    return isValid;
  };

  const transformWorkoutPlanData = (
    clientId: number,
    trainerId: number | null,
    workoutPlanName: string,
    planDuration: number,
    sessionStartTime: Dayjs | null,
    sessionEndTime: Dayjs | null,
    milestones: any[]
  ) => {
    const startTime = convertDayjsToTimestamp(sessionStartTime);
    const endTime = convertDayjsToTimestamp(sessionEndTime);

    const transformedMilestones = milestones.reduce(
      (milestoneObj, milestone) => {
        milestoneObj[milestone.id] = {
          id: milestone.id,
          startDate: milestone.startDate
            ? getStartOfDayTimestamp(milestone.startDate)
            : null,
          endDate: milestone.endDate
            ? getStartOfDayTimestamp(milestone.endDate)
            : null,
          workoutDays: milestone.workoutDays.reduce((dayObj:any, day:any) => {
            dayObj[day.id] = {
              id: day.id,
              sessionStartTime: day.sessionStartTime
                ? convertDayjsToTimestamp(day.sessionStartTime)
                : null,
              sessionEndTime: day.sessionEndTime
                ? convertDayjsToTimestamp(day.sessionEndTime)
                : null,
              workouts: day.workouts.reduce((workoutObj:any, workout:any)  => {
                workoutObj[workout.id] = {
                  id: workout.id,
                  name: workout.name,
                  reps: workout.reps,
                  sets: workout.sets,
                  weight: workout.weight,
                  activeTab: workout.activeTab,
                  workout: {
                    id: workout.workout.id,
                    name: workout.workout.name,
                    levelId: workout.workout.levelId,
                    fileUrl: workout.workout.fileUrl,
                    musclesTargeted:
                      typeof workout.workout.musclesTargeted === "string"
                        ? JSON.parse(workout.workout.musclesTargeted)
                        : workout.workout.musclesTargeted,
                  },
                };
                return workoutObj;
              }, {} as Record<number, any>),
            };
            return dayObj;
          }, {} as Record<number, any>),
        };
        return milestoneObj;
      },
      {} as Record<number, any>
    );

    return {
      clientId,
      trainerId,
      workoutPlanName: workoutPlanName.trim(),
      workoutPlanDuration: planDuration,
      sessionStartTime: startTime,
      sessionEndTime: endTime,
      workoutPlans: transformedMilestones,
      planCategory: activeTab,
    };
  };

  const setMilestonesFromApi = (apiData: any) => {
    if (!apiData) return;

    setSelectedClientId(apiData.clientId);
    setGoal(
      clients.find((c) => c.id === apiData.clientId)?.longTermGoal ||
      "Workout Plan"
    );
    setWorkoutPlanName(apiData.workoutPlanName);
    setPlanDuration(apiData.workoutPlanDuration);
    setSessionStartTime(dayjs.utc(apiData.sessionStartTime));
    setSessionEndTime(dayjs.utc(apiData.sessionEndTime));

    const parsedPlans = JSON.parse(apiData.workoutPlans);

    const transformedMilestones: Milestone[] = Object.values(parsedPlans).map(
      (plan: any) => ({
        id: plan.id,
        startDate: plan.startDate ? dayjs.unix(plan.startDate) : null,
        endDate: plan.endDate ? dayjs.unix(plan.endDate) : null,
        workoutDays: Object.values(plan.workoutDays || {}).map((day: any) => ({
          id: day.id,
          sessionStartTime: day.sessionStartTime
            ? dayjs.utc(day.sessionStartTime)
            : null,
          sessionEndTime: day.sessionEndTime
            ? dayjs.utc(day.sessionEndTime)
            : null,
          workouts: Object.values(day.workouts || {}).map((workout: any) => ({
            id: workout.id,
            name: workout.name,
            reps: workout.reps || null,
            sets: workout.sets || null,
            weight: workout.weight || null,
            activeTab: workout.activeTab || 1,
            workout: {
              id: workout.workout.id,
              name: workout.workout.name,
              levelId: workout.workout.levelId,
              fileUrl: workout.workout.fileUrl || null,
              musclesTargeted: workout.workout.musclesTargeted.map(
                (muscle: any) => ({
                  id: muscle.id,
                  name: muscle.name,
                  benefit: muscle.benefit,
                })
              ),
            },
          })),
        })),
      })
    );

    setMilestones(transformedMilestones);
  };

  const handleCreateWorkoutPlan = () => {
    setIsCreating(true);
    const result = validateWorkoutPlan();
    if (result) {
      const planData = transformWorkoutPlanData(
        Number(selectedClientId),
        roleId,
        workoutPlanName,
        Number(planDuration),
        sessionStartTime,
        sessionEndTime,
        milestones
      );
      apiPost(API.CREATE_WORKOUT_PLAN, planData)
        .then((response) => {
          const statusCode = response?.status?.code;
          const message = response?.status?.message;

          if (statusCode === 1000) {
            showAlert("Workout Plan created successfully.", "success");
            OnCreate?.(response?.data.id);
          } else {
            showAlert(message || "Failed to create workout plan.", "error");
          }
        })
        .catch(() => {
          showAlert(
            "An error occurred while creating the workout plan. Please try again later.",
            "error"
          );
        })
        .finally(() => setIsCreating(false));
    }
  };

  const handleUpdateWorkoutPlan = (workoutPlanId: number) => {
    setIsUpdating(true);
    const planData = transformWorkoutPlanData(
      Number(selectedClientId),
      roleId,
      workoutPlanName,
      Number(planDuration),
      sessionStartTime,
      sessionEndTime,
      milestones
    );

    apiPut(`${API.UPDATE_WORKOUT_PLAN}/${workoutPlanId}`, planData)
      .then((data) => {
        if (data.status.code === 1000) {
          showAlert("Workout updated successfully", "success");
          OnCreate?.(data?.data.id);
        } else {
          showAlert(
            data.status.message ||
            "Unexpected error occurred while updating workout",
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
      .finally(() => setIsUpdating(false));
  };

  return (
    <Box p={1} className="create-plan-container">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box className="header">
        <Typography variant="h5" className="title">
          {`${categoryOptions.find((category) => category.id === activeTab)
              ?.name || "Workout"
            } Plan`}
        </Typography>

        <Box
          display="flex"
          justifyContent="flex-end"
          gap={2}
          className="options-container"
        >
          <Button
            variant="outlined"
            onClick={() => onCancel?.()}
            className="cancel-button"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() =>
              workoutPlanId
                ? handleUpdateWorkoutPlan(workoutPlanId)
                : handleCreateWorkoutPlan()
            }
            className="create-button"
          >
            {workoutPlanId ? "Update" : "Create"}
          </Button>
        </Box>
      </Box>

      <FormControl fullWidth sx={{ my: 1 }} error={!!errors.clientId}>
        <InputLabel>
          Client Name<span> *</span>
        </InputLabel>
        <Select
          value={selectedClientId}
          onChange={handleClientChange}
          label="Client Name"
          required
        >
          {clients.map((client) => (
            <MenuItem key={client.id} value={client.id}>
              {client.name}
            </MenuItem>
          ))}
        </Select>
        {errors.clientId && <FormHelperText>{errors.clientId}</FormHelperText>}
      </FormControl>

      <TextField label="Goal" fullWidth value={goal} disabled sx={{ my: 1 }} />

      <TextField
        label="Workout Plan Name"
        fullWidth
        required
        onChange={(e) => {
          setWorkoutPlanName(e.target.value);
          clearFieldError("workoutPlanName");
        }}
        value={workoutPlanName}
        error={!!errors.workoutPlanName}
        helperText={errors.workoutPlanName || ""}
        sx={{ my: 1 }}
      />

      <FormControl fullWidth sx={{ my: 1 }} error={!!errors.planDuration}>
        <InputLabel>
          Plan Duration (in months) <span> *</span>
        </InputLabel>
        <Select
          value={planDuration}
          onChange={(e) => {
            setPlanDuration(Number(e.target.value));
            clearFieldError("planDuration");
          }}
          label="Plan Duration (in months)"
          required
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
            <MenuItem key={month} value={month}>
              {month}
            </MenuItem>
          ))}
        </Select>
        {errors.planDuration && (
          <FormHelperText>{errors.planDuration}</FormHelperText>
        )}
      </FormControl>

      <Box className="picker-box">
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <TimePicker
            label="Session Start Time"
            value={sessionStartTime}
            onChange={(newValue: Dayjs | null) => {
              if (newValue) {
                setSessionStartTime(newValue);
                clearFieldError("sessionStartTime");
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                required
                error={!!errors.sessionStartTime}
                helperText={errors.sessionStartTime || ""}
                sx={{
                  flex: 2,
                }}
              />
            )}
          />
        </LocalizationProvider>
        <Typography
          sx={{
            flex: "0",
            whiteSpace: "nowrap",
            textDecoration: "underline",
            cursor: "pointer",
          }}
          onClick={() => handleApplyToAll("sessionStartTime")}
        >
          Apply to all
        </Typography>
      </Box>

      <Box className="picker-box">
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <TimePicker
            label="Session End Time"
            value={sessionEndTime}
            onChange={(newValue: Dayjs | null) => {
              if (newValue) {
                setSessionEndTime(newValue);
                clearFieldError("sessionEndTime");
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                required
                error={!!errors.sessionEndTime}
                helperText={errors.sessionEndTime || ""}
                sx={{
                  flex: 3,
                }}
              />
            )}
          />
        </LocalizationProvider>
        <Typography
          sx={{
            flex: "0",
            whiteSpace: "nowrap",
            textDecoration: "underline",
            cursor: "pointer",
          }}
          onClick={() => handleApplyToAll("sessionEndTime")}
        >
          Apply to all
        </Typography>
      </Box>

      {milestones.map((milestone) => {
        const milestoneHasError = !!errors.milestones?.[milestone.id];

        return (
          <Accordion
            key={milestone.id}
            sx={{
              border: milestoneHasError ? "1px solid #d32f2f" : "none",
            }}
            className="milestone-accordion"
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6">Milestone {milestone.id}</Typography>
              <IconButton
                onClick={() => removeMilestone(milestone.id)}
                sx={{ ml: "auto" }}
              >
                <CloseIcon color="error" />
              </IconButton>
            </AccordionSummary>
            <AccordionDetails>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Start Date"
                  value={
                    milestone.startDate ? dayjs(milestone.startDate) : null
                  }
                  onChange={(newValue: Dayjs | null) =>
                    updateMilestone(milestone.id, "startDate", newValue)
                  }
                  minDate={today}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      required
                      sx={{ my: 1 }}
                      error={!!errors.milestones?.[milestone.id]?.startDate}
                      helperText={
                        errors.milestones?.[milestone.id]?.startDate || ""
                      }
                      InputProps={{
                        ...params.InputProps,
                        inputComponent: CustomInputComponent,
                      }}
                    />
                  )}
                />

                <DatePicker
                  label="End Date"
                  value={milestone.endDate ? dayjs(milestone.endDate) : null}
                  onChange={(newValue: Dayjs | null) =>
                    updateMilestone(milestone.id, "endDate", newValue)
                  }
                  minDate={today}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      required
                      sx={{ my: 1 }}
                      error={!!errors.milestones?.[milestone.id]?.endDate}
                      helperText={
                        errors.milestones?.[milestone.id]?.endDate || ""
                      }
                      InputProps={{
                        ...params.InputProps,
                        inputComponent: CustomInputComponent,
                      }}
                    />
                  )}
                />
              </LocalizationProvider>

              {milestone.workoutDays.map((day) => (
                <Accordion
                  key={`${milestone.id}-${day.id}`}
                  className="day-accordion"
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="h6">Day {day.id}</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ padding: "1rem" }}>
                    <Box my={1}>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <TimePicker
                          label="Start Time"
                          value={
                            day.sessionStartTime
                              ? dayjs(day.sessionStartTime, "HH:mm")
                              : null
                          }
                          onChange={(newValue: Dayjs | null) => {
                            if (newValue) {
                              setMilestones((prev) =>
                                prev.map((m) =>
                                  m.id === milestone.id
                                    ? {
                                      ...m,
                                      workoutDays: m.workoutDays.map((d) =>
                                        d.id === day.id
                                          ? {
                                            ...d,
                                            sessionStartTime: newValue,
                                          }
                                          : d
                                      ),
                                    }
                                    : m
                                )
                              );
                              clearFieldError(
                                "sessionStartTime",
                                milestone.id,
                                day.id
                              );
                            }
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              required
                              error={
                                !!errors?.milestones?.[milestone.id]
                                  ?.workoutDays?.[day.id]?.sessionStartTime
                              }
                              helperText={
                                errors?.milestones?.[milestone.id]
                                  ?.workoutDays?.[day.id]?.sessionStartTime ||
                                ""
                              }
                            />
                          )}
                        />
                      </LocalizationProvider>
                    </Box>

                    <Box my={1}>
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <TimePicker
                          label="End Time"
                          value={
                            day.sessionEndTime
                              ? dayjs(day.sessionEndTime, "HH:mm")
                              : null
                          }
                          onChange={(newValue: Dayjs | null) => {
                            if (newValue) {
                              setMilestones((prev) =>
                                prev.map((m) =>
                                  m.id === milestone.id
                                    ? {
                                      ...m,
                                      workoutDays: m.workoutDays.map((d) =>
                                        d.id === day.id
                                          ? { ...d, sessionEndTime: newValue }
                                          : d
                                      ),
                                    }
                                    : m
                                )
                              );
                              clearFieldError(
                                "sessionEndTime",
                                milestone.id,
                                day.id
                              );
                            }
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              required
                              error={
                                !!errors?.milestones?.[milestone.id]
                                  ?.workoutDays?.[day.id]?.sessionEndTime
                              }
                              helperText={
                                errors?.milestones?.[milestone.id]
                                  ?.workoutDays?.[day.id]?.sessionEndTime || ""
                              }
                            />
                          )}
                        />
                      </LocalizationProvider>
                    </Box>

                    <DropArea milestoneId={milestone.id} dayId={day.id} />
                  </AccordionDetails>
                </Accordion>
              ))}
            </AccordionDetails>
          </Accordion>
        );
      })}

      <Button
        variant="contained"
        onClick={addMilestone}
        className="add-milestone-button"
      >
        Add Milestone
      </Button>
      {errors.milestoneCount && (
        <Typography className="error-text">{errors.milestoneCount}</Typography>
      )}

      {(isCreating || isUpdating || isPlanLoading) && (
        <Box className="spinning-loader">
          <SpinningLoader />
        </Box>
      )}
    </Box>
  );
};

export default CreateWorkoutPlan;