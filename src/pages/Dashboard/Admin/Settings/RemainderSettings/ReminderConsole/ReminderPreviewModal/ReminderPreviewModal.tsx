import { Box, Typography, Modal, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./ReminderPreviewModal.scss";

interface Reminder {
  id: number;
  name: string;
  createdOn: string;
  type: string;
  activePeriod: string;
  status: string;
  audience: string;
  count: number;
}


interface ReminderPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminderData: Reminder | null;
}


const mockQuestions = [
    { text: "Have you completed the Employee call with the client?", tag: "Service" },
    { text: "Is the client's membership renewal processed?", tag: "Service" },
    { text: "Has the feedback form been sent to the client?", tag: "Employee" },
    { text: "Is the appointment for the fitness assessment scheduled?", tag: "Service" },
    { text: "Has the client received the promotional offer details?", tag: "Employee" },
    { text: "Is the equipment maintenance check completed?", tag: "Employee" },
    { text: "Have you updated the client's training plan?", tag: "Service" },
    { text: "Is the client aware of the new class schedule?", tag: "Employee" },
    { text: "Has the payment issue been resolved for the client?", tag: "Service" },
    { text: "Is the welcome kit dispatched to the new member?", tag: "Employee" },
];

const ReminderPreviewModal: React.FC<ReminderPreviewModalProps> = ({ isOpen, onClose, reminderData }) => {
  if (!reminderData) return null;

  const details = {
    "Service Type": reminderData.type,
    "Reminder Name": reminderData.name,
    "Created On": reminderData.createdOn,
    "Active Period": reminderData.activePeriod,
    "Status": reminderData.status,
    "Audience": reminderData.audience,
    "Count": reminderData.count,
  };

  return (
    <Modal open={isOpen} onClose={onClose} className="preview-modal-backdrop">
      <Box className="preview-modal-container">
        <IconButton onClick={onClose} className="close-button"><CloseIcon /></IconButton>
        <Typography variant="h5" className="modal-title">
          Reminder Preview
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

export default ReminderPreviewModal;