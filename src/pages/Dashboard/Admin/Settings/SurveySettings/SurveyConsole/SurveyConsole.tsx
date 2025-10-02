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
  Fade,
  Alert,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import dayjs, { Dayjs } from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import SurveyPreviewModal from "./SurveyPreviewModal/SurveyPreviewModal";

import "./SurveyConsole.scss";

interface Survey {
  id: number; 
  name: string;
  createdOn: string;
  activePeriod: string;
  status: string;
  confidence: string;
  audience: string;
  count: number;
}

const initialSurveyData: Survey[] = [
  {
    id: 1,
    audience: "All",
    name: "Survey Name-1",
    createdOn: "23-06-25 / 9:00 AM",
    activePeriod: "24-06-25 to 30-06-25",
    status: "Active",
    confidence: "High",
    count: 100,
  },
  {

    id: 2,
    audience: "All",
    name: "Survey Name-2",
    createdOn: "23-06-25 / 9:00 AM",
    activePeriod: "24-06-25 to 30-06-25",
    status: "Active",
    confidence: "Medium",
    count: 100,
  },
  {
    id: 3,
    name: "Survey Name-3",
    audience: "All",
    createdOn: "23-06-25 / 9:00 AM",
    activePeriod: "24-06-25 to 30-06-25",
    status: "Active",
    confidence: "High",
    count: 100,
  },
  {
    id: 4,
    name: "Survey Name-4",
    audience: "All",
    createdOn: "23-06-25 / 9:00 AM",
    activePeriod: "24-06-25 to 30-06-25",
    status: "Active",
    confidence: "High",
    count: 100,
  },
];

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteModalProps> = ({ open, onClose, onConfirm }) => (
  <Modal open={open} onClose={onClose}>
    <Box className="modal-container-survey-del">
      <Box className="modal-card-survey-del">
        <Box className="modal-header-survey-del">
          <Typography className="modal-title-survey-del">Confirm Deletion</Typography>
          <IconButton onClick={onClose} size="small"><Close /></IconButton>
        </Box>
        <Typography>Are you sure you want to delete this survey?</Typography>
        <Box className="modal-footer-survey-del">
          <Button variant="outlined" className="cancel-btn-survey-del" onClick={onClose}>Cancel</Button>
          <Button variant="contained" color="error" className="delete-btn-survey-del" onClick={onConfirm}>Delete</Button>
        </Box>
      </Box>
    </Box>
  </Modal>
);


interface SurveyConsoleProps {
  branchId: number | null;
}

const SurveyConsole: React.FC<SurveyConsoleProps> = ({ branchId }) => {
  const [surveys, setSurveys] = useState<Survey[]>(initialSurveyData);
  const [surveyType, setSurveyType] = useState("PT Session");
  const [createdDate, setCreatedDate] = useState<Dayjs | null>(dayjs());
  const [search, setSearch] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [surveyToDelete, setSurveyToDelete] = useState<Survey | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");

  useEffect(() => {
    if (isAlertVisible) {
      const timer = setTimeout(() => {
        setIsAlertVisible(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isAlertVisible]);

  const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    setSurveyType(event.target.value);
  };

  const handleDateChange = (newValue: Dayjs | null) => {
    setCreatedDate(newValue);
  };

  const handlePreviewOpen = (survey: Survey) => {
    setSelectedSurvey(survey);
    setIsPreviewOpen(true);
  };

  const handlePreviewClose = () => {
    setIsPreviewOpen(false);
    setSelectedSurvey(null);
  };

  const handleDeleteClick = (survey: Survey) => {
    setSurveyToDelete(survey);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (surveyToDelete) {
      setSurveys(surveys.filter((s) => s.id !== surveyToDelete.id));
      setIsDeleteModalOpen(false);
      setSurveyToDelete(null);
      showAlert("Survey deleted successfully!", "success");
    }
  };

  const filteredSurveys = surveys.filter((survey) =>
    survey.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box className="survey-console-page">
      <Fade in={isAlertVisible}>
        <Box className="custom-alert-container">
          <Alert severity={alertSeverity} onClose={() => setIsAlertVisible(false)}>
            {alertMessage}
          </Alert>
        </Box>
      </Fade>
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
            value={surveyType}
            onChange={handleSelectChange}
            className="survey-type-dropdown"
            size="small"
          >
            <MenuItem value="PT Session">PT Session</MenuItem>
            <MenuItem value="Pre Sales">Pre Sales</MenuItem>
            <MenuItem value="Membership Renewal">Membership Renewal</MenuItem>
            <MenuItem value="Feedback">Feedback</MenuItem>
            <MenuItem value="Survey">Survey</MenuItem>
            <MenuItem value="Classes">Classes</MenuItem>
            <MenuItem value="Referral">Referral</MenuItem>
            <MenuItem value="PT Renewal">PT Renewal</MenuItem>
          </Select>
        </FormControl>

        <Box className="survey-cards-grid">
          <Box className="scroll-container">
            {filteredSurveys.map((survey) => (
              <Box key={survey.id} className="survey-card">
                <Box className="survey-card-content">
                  <Typography variant="h6" className="survey-name">
                    {survey.name}
                  </Typography>
                  <Box className="survey-details">
                    {Object.entries(survey)
                      .slice(2)
                      .map(([key, value]) => {
                        const label = key
                          .replace(/([A-Z])/g, " $1")
                          .replace(/^./, (str) => str.toUpperCase());
                        return (
                          <Box className="detail-item" key={key}>
                            <Typography
                              variant="body2"
                              className="detail-label"
                            >
                              {label}
                            </Typography>
                            <Typography
                              variant="body2"
                              className="detail-colon"
                            >
                              :
                            </Typography>
                            <Typography
                              variant="body2"
                              className="detail-value"
                            >
                              {String(value)}
                            </Typography>
                          </Box>
                        );
                      })}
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
                    onClick={() => handleDeleteClick(survey)}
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
        surveyType={surveyType}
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