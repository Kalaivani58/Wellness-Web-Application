import { Box, Typography, Modal, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./SurveyPreviewModal.scss";

interface Survey {
  name: string;
  createdOn: string;
  schedule: string;
  activePeriod: string;
  status: string;
  confidence: string;
  audience: string;
  count: number;
}

interface SurveyPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  surveyData: Survey | null;
  surveyType: string;
}

const mockQuestions = [
  { text: "How would you rate the cleanliness of the gym facility?", tag: "Service" },
  { text: "How satisfied are you with the equipment availability and condition?", tag: "Employee" },
  { text: "How do you rate the trainer's professionalism and support?", tag: "Service" },
  { text: "How would you rate the cleanliness of the gym facility?", tag: "Employee" },
  { text: "How would you rate the cleanliness of the gym facility?", tag: "Service" },
  { text: "How would you rate the overall ambiance and environment of the gym?", tag: "Employee" },
  { text: "How would you rate the cleanliness of the gym facility?", tag: "Sentiment" },
  { text: "How likely are you to recommend this gym to a friend or colleague?", tag: "Sentiment" },
  { text: "How would you rate the cleanliness of the gym facility?", tag: "Service" },
  { text: "How satisfied are you with the equipment availability and condition?", tag: "Sentiment" },
];

const SurveyPreviewModal: React.FC<SurveyPreviewModalProps> = ({
  isOpen,
  onClose,
  surveyData,
  surveyType,
}) => {
  if (!surveyData) return null;

  const nameLabel = surveyType === "Feedback" ? "Feedback Name" : "Survey Name";
  const purposeLabel = surveyType === "Feedback" ? "Feedback Purpose" : "Survey Purpose";
  
  const details = {
      Audience: surveyData.audience,
    "Service Type": "PT Session",
    Type: "Transformation",
    [nameLabel]: surveyData.name,
    [purposeLabel]: "--",
    "Created On": surveyData.createdOn,
    "Active Period": surveyData.activePeriod,
    Status: surveyData.status,
    Count: surveyData.count,
  };

  return (
    <Modal open={isOpen} onClose={onClose} className="preview-modal-backdrop">
      <Box className="preview-modal-container">
        <IconButton onClick={onClose} className="close-button">
          <CloseIcon />
        </IconButton>
        <Typography variant="h5" className="modal-title">
          {surveyType} Preview
        </Typography>
        <Box className="modal-content-body">
          <Box className="details-section">
            {Object.entries(details).map(([key, value]) => (
              <Box className="detail-row" key={key}>
                <Typography className="detail-key">{key}</Typography>
                <Typography className="detail-colon">:</Typography>
                <Typography className="detail-value">{String(value)}</Typography>
              </Box>
            ))}
          </Box>
          <Box className="questions-section">
            {mockQuestions.map((q, index) => (
              <Box className="question-item" key={index}>
                <Typography className="question-text">
                  <span className="question-number">{`Q${index + 1}`}</span> {q.text}
                </Typography>
                <Typography className={`question-tag tag-${q.tag.toLowerCase()}`}>
                  {q.tag}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

export default SurveyPreviewModal;