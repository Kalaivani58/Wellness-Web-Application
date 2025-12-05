import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputAdornment,
  IconButton,
  SelectChangeEvent,
  Modal,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { Dayjs } from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { apiGet,apiDelete } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import SurveyPreviewModal from "./SurveyPreviewModal/SurveyPreviewModal";
import { useDebounce } from "use-debounce";
import { parseAndFormatUTCDateTime } from "../../../../../../utils/TimeUtils";

import "./SurveyConsole.scss";

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteModalProps> = ({
  open,
  onClose,
  onConfirm,
}) => (
  <Modal open={open} onClose={onClose}>
    <Box className="modal-container-survey-del">
      <Box className="modal-card-survey-del">
        <Box className="modal-header-survey-del">
          <Typography className="modal-title-survey-del">
            Confirm Deletion
          </Typography>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
        <Typography>Are you sure you want to delete this survey?</Typography>
        <Box className="modal-footer-survey-del">
          <Button
            variant="outlined"
            className="cancel-btn-survey-del"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            className="delete-btn-survey-del"
            onClick={onConfirm}
          >
            Delete
          </Button>
        </Box>
      </Box>
    </Box>
  </Modal>
);

interface SurveyConsoleProps {
  branchId: number | null;
}

interface SurveyOption {
  text?: string;
  points?: number;
}

interface SurveyQuestion {
  id: number;
  question: string;
  options: (string | SurveyOption)[];
}

interface ConfidenceLevel {
  from: number;
  to: number;
  level: string;
}

interface SurveyForm {
  id: number;
  branchId: number;
  title: string;
  category: string;
  questions: SurveyQuestion[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  purpose: string;
  audience: string;
  confidenceLevel: ConfidenceLevel[];
  status: string;
  count: number;
}

const SurveyConsole: React.FC<SurveyConsoleProps> = ({ branchId }) => {
  const [surveys, setSurveys] = useState<SurveyForm[]>([]);
  const [createdDate, setCreatedDate] = useState<Dayjs | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearchQuery] = useDebounce(search, 500);
  const [surveyAudiences, setSurveyAudiences] = useState<string[]>([]);
  const [audience, setAudience] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<SurveyForm | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [surveyToDelete, setSurveyToDelete] = useState<number | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const detailConfig: { key: keyof SurveyForm; label: string }[] = [
    { key: "category", label: "Category" },
    { key: "audience", label: "Audience" },
    { key: "startDate", label: "Start Date" },
    { key: "endDate", label: "End Date" },
    { key: "status", label: "Status" },
    { key: "count", label: "Count" },
  ];

  const handleAudienceChange = (event: SelectChangeEvent) => {
    setAudience(event.target.value as string);
  };

  const handleDateChange = (newValue: Dayjs | null) => {
    setCreatedDate(newValue);
  };

  const handlePreviewOpen = (survey: SurveyForm) => {
    setSelectedSurvey(survey);
    setIsPreviewOpen(true);
  };

  const handlePreviewClose = () => {
    setIsPreviewOpen(false);
    setSelectedSurvey(null);
  };

  const handleDeleteClick = (id: number) => {
    setSurveyToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (surveyToDelete) {
      apiDelete(`${API.DELETE_SURVEY_API}/${surveyToDelete}`)
        .then((response) => {
          const statusCode: number = response?.status?.code;
          const message: string = response?.status?.message;

          if (statusCode === 1000) {
            setSurveyToDelete(null);
            fetchSurveyForms();
          } else {
            showAlert(message || "Failed to delete survey", "error");
          }
        })
        .catch(() => {
          showAlert("Error occurred while deleting survey", "error");
        });
    }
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

  const fetchSurveyForms = () => {
    if (!branchId) return;
    
    const params: Record<string, string> = {};
    if (createdDate) params.createdAt = createdDate.format("YYYY-MM-DD");
    if (audience) params.audience = audience;
    if (debouncedSearchQuery) params.search = debouncedSearchQuery;

    const queryString = new URLSearchParams(params).toString();

    apiGet(`${API.GET_ACTIVE_SURVEYS_API}?branchId=${branchId}&${queryString}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const forms = (
            Array.isArray(response?.data) ? response.data : []
          ).map((form: any) => {
            const start = parseAndFormatUTCDateTime(form.startDate);
            const end = parseAndFormatUTCDateTime(form.endDate);
            const status = form.isActive ? "Active" : "Expired";

            return {
              ...form,
              startDate: `${start.date} - ${start.time}`,
              endDate: `${end.date} - ${end.time}`,
              status,
            };
          });
          setSurveys(forms);
        } else {
          showAlert(message || "Failed to fetch survey forms", "error");
          setSurveys([]);
        }
      })
      .catch(() => {
        setSurveys([]);
        showAlert("Error occurred while fetching survey forms", "error");
      });
  };

  useEffect(() => {
    fetchSurveyForms();
  }, [branchId, debouncedSearchQuery, audience, createdDate]);

  useEffect(() => {
    fetchSurveyAudience();
  }, [branchId]);

  return (
    <Box className="survey-console-page">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="survey-console-container">
        <Box className="header-section">
          <Typography variant="h4" className="page-title">
            Survey Console
          </Typography>
          <Box className="header-actions">
            <TextField
              placeholder="Search"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img
                      src={searchGif}
                      alt="search"
                      className="search-icon-survey"
                    />
                  </InputAdornment>
                ),
              }}
            />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Created Date"
                value={createdDate}
                onChange={handleDateChange}
                renderInput={(params) => <TextField {...params} size="small" />}
              />
            </LocalizationProvider>
          </Box>
        </Box>

        <FormControl className="survey-type-filter">
          <Select
            value={audience}
            onChange={handleAudienceChange}
            displayEmpty
            className="survey-type-dropdown"
            size="small"
          >
            {surveyAudiences.map((aud) => (
              <MenuItem key={aud} value={aud}>
                {aud}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box className="survey-cards-grid">
          <Box className="scroll-container">
            {surveys.map((survey) => (
              <Box key={survey.id} className="survey-card">
                <Box className="survey-card-content">
                  <Typography variant="h6" className="survey-name">
                    {survey.title}
                  </Typography>
                  <Box className="survey-details">
                    {detailConfig.map(({ key, label }) => (
                      <Box className="detail-item" key={key}>
                        <Typography variant="body2" className="detail-label">
                          {label}
                        </Typography>
                        <Typography variant="body2" className="detail-colon">
                          :
                        </Typography>
                        <Typography variant="body2" className="detail-value">
                          {String(survey[key] ?? "-")}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
                <Box className="survey-card-actions">
                  <Button
                    className="preview-button"
                    variant="outlined"
                    startIcon={<VisibilityOutlinedIcon />}
                    onClick={() => handlePreviewOpen(survey)}
                  >
                    Preview Survey
                  </Button>
                  <IconButton
                    size="small"
                    className="delete-button"
                    onClick={() => handleDeleteClick(survey.id)}
                  >
                    <DeleteOutlineIcon />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <SurveyPreviewModal
        isOpen={isPreviewOpen}
        onClose={handlePreviewClose}
        surveyData={selectedSurvey as any}
      />
      <DeleteConfirmationModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  );
};

export default SurveyConsole;