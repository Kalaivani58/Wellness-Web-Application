import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  TextField,
  Typography,
  SelectChangeEvent,
  List,
  ListItem,
  Stack,
} from "@mui/material";

import { Edit } from "@mui/icons-material";
import CachedOutlinedIcon from "@mui/icons-material/CachedOutlined";
import CheckIcon from "@mui/icons-material/Check";
import SendIcon from "@mui/icons-material/Send";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { Dayjs } from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { apiPost, apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { convertDayjsToTimestamp } from "../../../../../../utils/TimeUtils";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

import "./SurveyBuilder.scss";

const DragHandleIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="8" cy="9" r="1.5" fill="#424242" />
    <circle cx="12" cy="9" r="1.5" fill="#424242" />
    <circle cx="16" cy="9" r="1.5" fill="#424242" />
    <circle cx="8" cy="15" r="1.5" fill="#424242" />
    <circle cx="12" cy="15" r="1.5" fill="#424242" />
    <circle cx="16" cy="15" r="1.5" fill="#424242" />
  </svg>
);

interface SurveyBuilderProps {
  branchId: number | null;
}

const SurveyBuilder: React.FC<SurveyBuilderProps> = ({ branchId }) => {
  const [category, setCategory] = useState("");
  const [audience, setAudience] = useState("");
  const [questionsLimit, setQuestionsLimit] = useState(10);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [surveyPurpose, setSurveyPurpose] = useState("");
  const [purposeError, setPurposeError] = useState(false);
  const [surveyTitle, setSurveyTitle] = useState("");
  const [surveyQuestions, setSurveyQuestions] = useState<any[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(
    null
  );
  const [maxScore, setMaxScore] = useState<number>(questionsLimit);
  const [highFrom, setHighFrom] = useState<number>(Math.max(2, maxScore - 3));
  const [mediumFrom, setMediumFrom] = useState<number>(2);
  const [surveyAudiences, setSurveyAudiences] = useState<string[]>([]);
  const [surveyCategories, setSurveyCategories] = useState<string[]>([]);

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

  const handleCategoryChange = (event: SelectChangeEvent) => {
    setCategory(event.target.value as string);
  };

  const handleAudienceChange = (event: SelectChangeEvent) => {
    setAudience(event.target.value as string);
  };

  const handleQuestionsLimitChange = (event: SelectChangeEvent) => {
    setQuestionsLimit(Number(event.target.value));
    setMaxScore(Number(event.target.value));
  };

  const handleHighFromChange = (value: number) => {
    if (value >= 2 && value <= maxScore) {
      setHighFrom(value);
      if (mediumFrom >= value) {
        setMediumFrom(value - 1);
      }
    }
  };

  const handleMediumFromChange = (value: number) => {
    if (value >= 2 && value < highFrom) {
      setMediumFrom(value);
    }
  };

  const handleDateChange = (newValue: Dayjs | null, option: string) => {
    if (option === "start") setStartDate(newValue);
    else if (option === "end") setEndDate(newValue);
  };

  const handleQuestionChange = (id: string, newText: string) => {
    setSurveyQuestions((currentQuestions) =>
      currentQuestions.map((q) => (q.id === id ? { ...q, text: newText } : q))
    );
  };

  const fetchSurveyAudience = () => {
    apiGet(API.GET_SURVEY_AUDIENCE_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
     
          const audiences = (response?.data || []).map((item: any) => 
            typeof item === 'string' ? item : item.label || item.value || item
          );
          setSurveyAudiences(audiences);
          if (audiences.length > 0) {
            setAudience(audiences[0]);
          }
        } else {
          setSurveyAudiences([]);
          showAlert(message || "Failed to fetch survey audiences", "error");
        }
      })
      .catch(() => {
        setSurveyAudiences([]);
        showAlert("Error occurred while fetching survey audiences", "error");
      });
  };

  const fetchSurveyCategories = () => {
    apiGet(API.GET_SURVEY_CATEGORIES_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
      
          const categories = (response?.data || []).map((item: any) => 
            typeof item === 'string' ? item : item.label || item.value || item
          );
          setSurveyCategories(categories);
          if (categories.length > 0) {
            setCategory(categories[0]);
          }
        } else {
          setSurveyCategories([]);
          showAlert(message || "Failed to fetch survey categories", "error");
        }
      })
      .catch(() => {
        setSurveyCategories([]);
        showAlert("Error occurred while fetching survey categories", "error");
      });
  };

  const generateSurveyQuestions = () => {
    if (!surveyPurpose.trim()) {
      setPurposeError(true);
      return;
    }
    const requestBody = {
      purpose: surveyPurpose,
      category: category,
      audience: audience,
      numQuestions: questionsLimit,
    };
    return apiPost(API.GENERATE_SURVEY_QUESTIONS_API, requestBody)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const { title, questions } = response.data;
          setSurveyTitle(title);
          setSurveyQuestions(questions);
        } else {
          setSurveyTitle("");
          setSurveyQuestions([]);
          showAlert(message || "Failed to generate survey questions", "error");
        }
      })
      .catch(() => {
        showAlert("Error generating survey questions", "error");
      });
  };

  const handleRegenerateQuestion = (id: number, question: string) => {
    const requestBody = {
      oldQuestion: question,
      title: surveyTitle,
      category: category,
      audience: audience,
      purpose: surveyPurpose,
    };

    apiPost(API.REGENERATE_SURVEY_QUESTION_API, requestBody)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const [firstQuestion] = response.data.questions;
          if (firstQuestion) {
            const { question, options } = firstQuestion;
            console.log(question, options);
            setSurveyQuestions((currentQuestions) =>
              currentQuestions.map((q) =>
                q.id === id ? { ...q, question: question, options } : q
              )
            );
          }
        } else {
          showAlert(
            message || "Failed to re-generate the survey question",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Failed to regenerate question", "error");
      });
  };

  const handleCreateSurvey = () => {
    const surveyData = {
      title: surveyTitle,
      purpose: surveyPurpose,
      questions: surveyQuestions,
      branchId: branchId,
      category: category.toLowerCase(),
      audience: audience.toLowerCase(),
      confidenceLevel: [
        {
          level: "High",
          from: highFrom,
          to: maxScore,
        },
        {
          level: "Medium",
          from: mediumFrom,
          to: highFrom - 1,
        },
        {
          level: "Low",
          from: 0,
          to: mediumFrom - 1,
        },
      ],
      startDate: convertDayjsToTimestamp(startDate),
      endDate: convertDayjsToTimestamp(endDate),
    };

    apiPost(API.CREATE_SURVEY_API, surveyData)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;
        if (statusCode === 1000) {
          setSurveyQuestions([]);
          setCategory("");
          setAudience("");
          setSurveyPurpose("");
          setStartDate(null);
          setEndDate(null);
        } else {
          showAlert(message || "Failed to create survey", "error");
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while creating survey. Please try again.",
          "error"
        );
      });
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    const items = Array.from(surveyQuestions);
    const [reorderedItem] = items.splice(source.index, 1);
    items.splice(destination.index, 0, reorderedItem);

    setSurveyQuestions(items);
  };

  useEffect(() => {
    fetchSurveyAudience();
    fetchSurveyCategories();
  }, [branchId]);

  return (
    <Box className="survey-builder-page">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="survey-builder-wrapper-card">
        <Typography variant="h4" component="h1" className="main-title">
          Survey Builder
        </Typography>

        <Box className="layout-container">
          <Box className="layout-item item-md-4">
            <Card className="inner-card builder-card">
              <FormControl fullWidth className="green-select">
                <Select
                  value={category}
                  onChange={handleCategoryChange}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return <span style={{ opacity: 0.9 }}>Category</span>;
                    }
                    return selected;
                  }}
                >
                  {surveyCategories.map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth className="green-select">
                <Select
                  value={audience}
                  onChange={handleAudienceChange}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ opacity: 0.9 }}>
                          Who Should receive this Survey
                        </span>
                      );
                    }
                    return selected;
                  }}
                >
                  {surveyAudiences.map((aud) => (
                    <MenuItem key={aud} value={aud}>
                      {aud}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                id="survey-purpose"
                label="Survey Purpose"
                multiline
                rows={3}
                fullWidth
                variant="outlined"
                value={surveyPurpose}
                onChange={(e) => {
                  setSurveyPurpose(e.target.value);
                  setPurposeError(false);
                }}
                error={purposeError}
                helperText={purposeError ? "Purpose is required*" : ""}
              />

              <Box className="questions-limit-control">
                <Typography>Questions Limit</Typography>
                <FormControl size="small">
                  <Select
                    value={questionsLimit.toString()}
                    onChange={handleQuestionsLimitChange}
                  >
                    {Array.from({ length: 6 }, (_, i) => i + 5).map((num) => (
                      <MenuItem key={num} value={num}>
                        {num}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Button
                variant="contained"
                className="generate-button"
                startIcon={<AutoAwesomeIcon />}
                onClick={generateSurveyQuestions}
              >
                Generate Questions
              </Button>
            </Card>
          </Box>

          <Box className="layout-item item-md-8">
            <Card className="inner-card questions-card">
              <Box className="card-header">
                <Typography>
                  {surveyTitle ? surveyTitle : "Survey Name"}
                </Typography>
                <Button variant="contained" className="header-button">
                  Edit / Recreate
                </Button>
              </Box>
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="surveyQuestions">
                  {(provided) => (
                    <List
                      className="questions-list"
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                    >
                      {surveyQuestions.length > 0 ? (
                        surveyQuestions.map((q, index) => {
                          const isCurrentlyEditing = editingQuestionId === q.id;
                          return (
                            <Draggable
                              key={q.id}
                              draggableId={q.id.toString()}
                              index={index}
                            >
                              {(provided) => (
                                <ListItem
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  disablePadding
                                  className="question-item"
                                >
                                  <IconButton
                                    size="small"
                                    className="drag-handle"
                                  >
                                    <DragHandleIcon />
                                  </IconButton>
                                  <Typography className="question-id">
                                    {`Q${index + 1}`}
                                  </Typography>
                                  {isCurrentlyEditing ? (
                                    <TextField
                                      value={q.question}
                                      onChange={(e) =>
                                        handleQuestionChange(
                                          q.id,
                                          e.target.value
                                        )
                                      }
                                      variant="standard"
                                      fullWidth
                                      autoFocus
                                      className="question-text-field"
                                    />
                                  ) : (
                                    <Typography className="question-text">
                                      {q.question}
                                    </Typography>
                                  )}
                                  <Box className="question-actions">
                                    {isCurrentlyEditing ? (
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          setEditingQuestionId(null)
                                        }
                                      >
                                        <CheckIcon fontSize="small" />
                                      </IconButton>
                                    ) : (
                                      <>
                                        <IconButton
                                          size="small"
                                          onClick={() =>
                                            setEditingQuestionId(q.id)
                                          }
                                        >
                                          <Edit fontSize="small" />
                                        </IconButton>
                                        <IconButton
                                          size="small"
                                          onClick={() =>
                                            handleRegenerateQuestion(
                                              q.id,
                                              q.question
                                            )
                                          }
                                        >
                                          <CachedOutlinedIcon fontSize="small" />
                                        </IconButton>
                                      </>
                                    )}
                                  </Box>
                                </ListItem>
                              )}
                            </Draggable>
                          );
                        })
                      ) : (
                        <Typography
                          variant="body2"
                          color="textSecondary"
                          align="center"
                          style={{ padding: "16px" }}
                        >
                          Generate questions to display
                        </Typography>
                      )}
                      {provided.placeholder}
                    </List>
                  )}
                </Droppable>
              </DragDropContext>
            </Card>
          </Box>

          <Box className="layout-item item-md-6">
            <Card className="inner-card confidence-card">
              <Box className="card-header">
                <Typography>Confidence Level Settings</Typography>
              </Box>
              <Box className="survey-builder-card-content ">
                <Box className="setting-row">
                  <Typography>Max Score for this survey</Typography>
                  <FormControl size="small">
                    <Select value={maxScore.toString()} disabled>
                      <MenuItem value={maxScore}>{maxScore}</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Box className="setting-row range-row">
                  <Typography>High Confidence Range</Typography>
                  <Box className="range-inputs">
                    <Typography>From</Typography>
                    <TextField
                      size="small"
                      type="number"
                      value={highFrom}
                      onChange={(e) =>
                        handleHighFromChange(Number(e.target.value))
                      }
                    />
                    <Typography>To</Typography>
                    <TextField
                      size="small"
                      type="number"
                      value={maxScore}
                      disabled
                    />
                  </Box>
                </Box>

                <Box className="setting-row range-row">
                  <Typography>Medium Confidence Range</Typography>
                  <Box className="range-inputs">
                    <Typography>From</Typography>
                    <TextField
                      size="small"
                      type="number"
                      value={mediumFrom}
                      onChange={(e) =>
                        handleMediumFromChange(Number(e.target.value))
                      }
                    />
                    <Typography>To</Typography>
                    <TextField
                      size="small"
                      type="number"
                      value={highFrom - 1}
                      disabled
                    />
                  </Box>
                </Box>

                <Box className="setting-row range-row">
                  <Typography>Low Confidence Range</Typography>
                  <Box className="range-inputs">
                    <Typography>From</Typography>
                    <TextField size="small" type="number" value={0} disabled />
                    <Typography>To</Typography>
                    <TextField
                      size="small"
                      type="number"
                      value={mediumFrom - 1}
                      disabled
                    />
                  </Box>
                </Box>
              </Box>
            </Card>
          </Box>

          <Box className="layout-item item-md-6">
            <Card className="inner-card trigger-card">
              <Box className="card-header">
                <Typography>Trigger Configuration</Typography>
              </Box>
              <Box className="survey-builder-card-content ">
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  {" "}
                  <Stack spacing={2} direction="column" className="date-row">
                    <Stack direction="row" alignItems="center" spacing={38}>
                      <Typography variant="body1" sx={{ minWidth: 100 }}>
                        Start Date/Time
                      </Typography>
                      <DateTimePicker
                        label="Start Date"
                        value={startDate}
                        inputFormat="DD/MM/YYYY hh:mm A"
                        onChange={(newValue) =>
                          handleDateChange(newValue, "start")
                        }
                        renderInput={(params) => (
                          <TextField {...params} size="small" />
                        )}
                        className="date-button"
                      />
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={39}>
                      <Typography variant="body1" sx={{ minWidth: 100 }}>
                        End Date/Time
                      </Typography>
                      <DateTimePicker
                        label="End Date"
                        value={endDate}
                        inputFormat="DD/MM/YYYY hh:mm A"
                        onChange={(newValue) =>
                          handleDateChange(newValue, "end")
                        }
                        renderInput={(params) => (
                          <TextField {...params} size="small" />
                        )}
                      />
                    </Stack>
                  </Stack>
                </LocalizationProvider>
              </Box>
            </Card>
          </Box>
        </Box>

        <Box className="send-button-container">
          <Button
            variant="contained"
            className="send-button"
            endIcon={<SendIcon />}
            onClick={handleCreateSurvey}
          >
            Send
          </Button>
        </Box>
      </Card>
    </Box>
  );
};

export default SurveyBuilder;