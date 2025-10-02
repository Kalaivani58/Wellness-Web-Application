import { Box, Typography, Modal, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./SurveyPreviewModal.scss";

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

interface SurveyPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  surveyData: SurveyForm | null;
}


const SurveyPreviewModal: React.FC<SurveyPreviewModalProps> = ({
  isOpen,
  onClose,
  surveyData,
}) => {
  if (!surveyData) return null;

  const [datePart, timePart] = surveyData.createdAt.split("T");
  const [year, month, day] = datePart.split("-");
  const [hour, minute] = timePart.split(":");

  const formatted = `${day}/${month}/${year} - ${hour}:${minute}`;

  const details = {
    Name: surveyData.title,
    Category: surveyData.category,
    Audience: surveyData.audience,
    Purpose: surveyData.purpose,
    "Created On": formatted,
    "Start Date": surveyData.startDate,
    "End Date": surveyData.endDate,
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
          Survey Preview
        </Typography>
        <Box className="modal-content-body">
          <Box className="details-section">
            {Object.entries(details).map(([key, value]) => (
              <Box className="detail-row" key={key}>
                <Typography className="detail-key">{key}</Typography>
                <Typography className="detail-colon">:</Typography>
                <Typography className="detail-value">
                  {String(value)}
                </Typography>
              </Box>
            ))}
          </Box>
          <Box className="questions-section">
            {surveyData.questions.map((q, index) => (
              <Box className="question-item" key={index}>
                <Typography className="question-text">
                  <span className="question-number">{`Q${index + 1}`}</span>{" "}
                  {q.question}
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
