import React from "react";
import { Box, Typography, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./FeedbackPreview.scss";
import { Feedback } from "./FeedbackCard";

interface FeedbackPreviewProps {
  feedback: Feedback; // Keep this for future dynamic data
  onClose: () => void;
}

// Using hardcoded details to perfectly match the provided image for styling
const details = [
  { label: "Service Type", value: "PT Session" },
  { label: "Type", value: "Transformation" },
  { label: "Feedback Name", value: "Feedback Name-1" },
  { label: "Feedback Purpose", value: "---" },
  { label: "Created On", value: "23-06-25 / 9:00 AM" },
  { label: "Schedule", value: "Instant Trigger" },
  { label: "Active Period", value: "24-06-25 to 30-06-25" },
  { label: "Status", value: "Active" },
  { label: "Audience", value: "All PT Clients" },
  { label: "Count", value: "100" },
];

const questions = [
  { id: 1, text: "How would you rate the cleanliness of the gym facility?", type: "Service" },
  { id: 2, text: "How satisfied are you with the equipment availability and condition?", type: "Employee" },
  { id: 3, text: "How do you rate the trainer’s professionalism and support?", type: "Employee" },
  { id: 4, text: "How would you rate the cleanliness of the gym facility?", type: "Service" },
  { id: 5, text: "How would you rate the cleanliness of the gym facility?", type: "Service" },
  { id: 6, text: "How would you rate the overall ambiance and environment of the gym?", type: "Employee" },
  { id: 7, text: "How would you rate the cleanliness of the gym facility?", type: "Sentiment" },
  { id: 8, text: "How likely are you to recommend this gym to a friend or colleague?", type: "Sentiment" },
  { id: 9, text: "How would you rate the cleanliness of the gym facility?", type: "Service" },
  { id: 10, text: "How satisfied are you with the equipment availability and condition?", type: "Sentiment" },
];

const FeedbackPreview: React.FC<FeedbackPreviewProps> = ({ feedback, onClose }) => {
  return (
    <Box className="feedback-modal">
      <Box className="feedback-header">
        <Typography variant="h6">Feedback Preview</Typography>
        <IconButton size="small" className="close-btn" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box className="feedback-content">
        <Box className="feedback-left">
          {details.map((item, index) => (
            <Box className="detail-row" key={index}>
              <Typography className="label">{item.label}</Typography>
              <Typography className="colon">:</Typography>
              <Typography className="value">{item.value}</Typography>
            </Box>
          ))}
        </Box>

        <Box className="feedback-right">
          {questions.map((q) => (
            <Box key={q.id} className="feedback-question">
              <Typography className="question-text">
                Q{q.id}: {q.text}
              </Typography>
              <Button className="type-button" disabled>{q.type}</Button>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default FeedbackPreview;