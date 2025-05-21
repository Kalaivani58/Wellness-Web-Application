import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  IconButton,
  Divider,
  Box,
  TextField,
  Button,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./CommentsPopup.scss";
import { apiPost } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";

interface CommentsPopupProps {
  open: boolean;
  onClose: () => void;
  setComment: React.Dispatch<React.SetStateAction<string>>;
}

const CommentsPopup: React.FC<CommentsPopupProps> = ({
  open,
  onClose,
  setComment,
}) => {
  const [inputText, setInputText] = useState("");
  const [inputError, setInputError] = useState(false);
  const [inputErrorMessage, setInputErrorMessage] = useState("");
  const [paraphrasedText, setParaphrasedText] = useState("");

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

  const getRephrasedText = () => {
    if (!inputText.trim()) {
      setInputError(true);
      setInputErrorMessage("Please enter a comment to rephrase.");
      return;
    }
    apiPost(API.REPHRASE_TEXT, { text: inputText })
      .then((data) => {
        if (data.status.code === 1000) {
          const paraphrased = data.data.paraphrasedText;
          setParaphrasedText(paraphrased);
        } else {
          showAlert(
            data.status.message || "Failed to paraphrase text.",
            "error"
          );
        }
      })
      .catch(() => {
        showAlert("Something went wrong while paraphrasing text.", "error");
      });
  };

  return (
    <Box>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        className="comments-popup-dialog"
      >
        <Box className="comments-popup">
          <Box className="header">
            <DialogTitle className="title">Comments</DialogTitle>
            <IconButton onClick={onClose} className="close-button">
              <CloseIcon />
            </IconButton>
          </Box>

          <Box className="content">
            <Box className="left-section">
              <TextField
                multiline
                minRows={10}
                fullWidth
                placeholder="Type your comment..."
                className="comment-field"
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  setInputError(false);
                  setInputErrorMessage("");
                }}
              />
              {inputError && (
                <Typography fontSize={12} ml={1} color="error">
                  {inputErrorMessage}*
                </Typography>
              )}

              <Button
                variant="contained"
                className="action-button"
                onClick={getRephrasedText}
              >
                Rephrase
              </Button>
            </Box>

            <Divider
              orientation="vertical"
              flexItem
              className="vertical-divider"
            />

            <Box className="right-section">
              <TextField
                multiline
                minRows={10}
                fullWidth
                placeholder="Rephrased comment..."
                className="comment-field"
                value={paraphrasedText}
                slotProps={{
                  input: {
                    readOnly: true,
                  },
                }}
              />
              <Button
                variant="contained"
                className="action-button"
                onClick={() => {
                  setComment(paraphrasedText);
                  onClose();
                }}
              >
                Keep It
              </Button>
            </Box>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
};

export default CommentsPopup;
