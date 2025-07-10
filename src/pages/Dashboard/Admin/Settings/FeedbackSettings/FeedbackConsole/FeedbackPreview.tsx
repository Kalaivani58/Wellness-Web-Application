import React from "react";
import { Box, Typography, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./FeedbackPreview.scss";
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

interface FeedbackPreviewProps {
  feedback: any;
  onClose: () => void;
}

const FeedbackPreview: React.FC<FeedbackPreviewProps> = ({ feedback, onClose }) => {
  const getStatus = (startDate: number, endDate: number): string => {
    const now = dayjs();
    const start = dayjs.unix(startDate);
    const end = dayjs.unix(endDate);

    if (now.isAfter(end)) {
      return 'Expired';
    }
    if (now.isBefore(start)) {
      return 'Upcoming';
    }
    return 'Active';
  };

  const details = [
    { label: "Service Type", value: feedback.serviceType },
    { label: "Type", value: feedback.serviceCategory },
    // { label: "Feedback Name", value: feedback.feedbackName },
    { label: "Feedback Purpose", value: feedback.feedbackPurpose || "---" },
    { label: "Created On", value: dayjs(feedback.createdAt).format('DD-MM-YY / h:mm A') },
    { label: "Schedule", value: feedback.triggerCondition },
    { label: "Active Period", value: `${feedback.startDate ? dayjs.unix(feedback.startDate).format('DD-MM-YY') : 'N/A'} to ${feedback.endDate ? dayjs.unix(feedback.endDate).format('DD-MM-YY') : 'N/A'}` },
    { label: "Status", value: getStatus(feedback.startDate, feedback.endDate) },
    { label: "Audience", value: feedback.triggerFor },
    { label: "Count", value: feedback.questions.length },
  ];

  const questions = feedback.questions || [];
  return (
    <Box className="feedback-modal">
      <Box className="feedback-header">
        <Typography variant="h6">Feedback Preview</Typography>
        <IconButton size="small" className="close-btn" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box className="feedback-name">
        <Typography variant="subtitle1" className="feedback-name-label">
          Feedback Name
        </Typography>
        <Typography variant="h5" className="feedback-name-value">
          {feedback.feedbackName}
        </Typography>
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
          {questions.map((q: any, index: number) => (
            <Box key={q.id || index} className="feedback-question">
              <Typography className="question-text">
                Q{index + 1}: {q.text}
              </Typography>
              <Button className="type-button" disabled>{q.category}</Button>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default FeedbackPreview;