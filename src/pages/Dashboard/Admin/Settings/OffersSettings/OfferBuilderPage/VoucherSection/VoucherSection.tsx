import React, { useState } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogContent,
  Typography,
  TextField,
  Select,
  MenuItem,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import SendIcon from "@mui/icons-material/Send";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { Dayjs } from "dayjs";
import { convertDayjsToTimestamp } from "../../../../../../../utils/TimeUtils";

import "./VoucherSection.scss";

interface OfferRulePayload {
  pricingConfig: Record<string, any>;
  flatDiscountConfig: Record<string, any>;
  walletPoints: number;
  voucherIds: number[];
  goodieIds: Record<string, any>;
  extensionConfig: Record<string, any>;
  offerLifespan: {
    startDate: number | null;
    endDate: number | null;
  };
}

interface VoucherPointsSectionProps {
  branchId: number;
  serviceTypeName?: string;
  targetAudience?: string;
  handleCreateOfferRuleApi: (payload: OfferRulePayload) => void;
}

const voucherOptions = [
  { id: 1, code: "WELCOME10" },
  { id: 2, code: "PTFLEX50" },
  { id: 3, code: "WALBONUS100" },
  { id: 4, code: "EARLYBIRD25" },
  { id: 5, code: "GYMFESTJUN" },
];

const VoucherSection: React.FC<VoucherPointsSectionProps> = ({
  branchId,
  serviceTypeName,
  targetAudience,
  handleCreateOfferRuleApi,
}) => {
  const [showLifespanDialog, setShowLifespanDialog] = useState(false);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [voucherId, setVoucherId] = useState<number>();

  const handleSendVoucherData = () => {
    const payload: OfferRulePayload = {
      pricingConfig: {},
      flatDiscountConfig: {},
      walletPoints: 0,
      voucherIds: voucherId ? [voucherId] : [],
      goodieIds: {},
      extensionConfig: {},
      offerLifespan: {
        startDate: startDate ? convertDayjsToTimestamp(startDate) : null,
        endDate: endDate ? convertDayjsToTimestamp(endDate) : null,
      },
    };

    handleCreateOfferRuleApi(payload);

    setShowLifespanDialog(false);
    setStartDate(null);
    setEndDate(null);
  };

  return (
    <>
      <Box className="voucher-points-card">
        <TableContainer component={Paper} className="voucher-table-container">
          <Table className="voucher-table">
            <TableHead>
              <TableRow>
                <TableCell>Service</TableCell>
                <TableCell>Target Audience</TableCell>
                <TableCell align="right">Voucher</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>{serviceTypeName}</TableCell>
                <TableCell>{targetAudience}</TableCell>
                <TableCell align="right">
                  <Select
                    size="small"
                    value={voucherId || ""}
                    onChange={(e) => setVoucherId(Number(e.target.value))}
                    displayEmpty
                    fullWidth
                  >
                    {voucherOptions.map((voucher) => (
                      <MenuItem key={voucher.id} value={voucher.id}>
                        {voucher.code}
                      </MenuItem>
                    ))}
                  </Select>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Box className="voucher-next-btn-container">
          <Button
            className="next-button"
            onClick={() => setShowLifespanDialog(true)}
          >
            Next →
          </Button>
        </Box>
      </Box>

      <Dialog
        open={showLifespanDialog}
        onClose={() => {
          setShowLifespanDialog(false);
          setStartDate(null);
          setEndDate(null);
        }}
        fullWidth
        maxWidth="xs"
        className="offer-lifespan-dialog"
      >
        <Box className="offer-lifespan-card">
          <Box className="card-header">
            <Typography className="card-title">Offer Life Span</Typography>
            <IconButton
              className="close-icon"
              onClick={() => {
                setShowLifespanDialog(false);
                setStartDate(null);
                setEndDate(null);
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          <DialogContent className="card-content">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Box className="date-row">
                <Typography className="date-label">Start Date</Typography>
                <DateTimePicker
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  inputFormat="DD/MM/YYYY hh:mm A"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Set Date/Time"
                      size="small"
                      variant="outlined"
                      fullWidth
                      inputProps={{
                        ...params.inputProps,
                        placeholder: "Set Date/Time",
                      }}
                    />
                  )}
                />
              </Box>

              <Box className="date-row">
                <Typography className="date-label">End Date</Typography>
                <DateTimePicker
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  inputFormat="DD/MM/YYYY hh:mm A"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Set Date/Time"
                      size="small"
                      variant="outlined"
                      fullWidth
                      inputProps={{
                        ...params.inputProps,
                        placeholder: "Set Date/Time",
                      }}
                    />
                  )}
                />
              </Box>
            </LocalizationProvider>
          </DialogContent>

          <Box className="send-button-container">
            <Button
              variant="contained"
              className="send-button"
              endIcon={<SendIcon />}
              onClick={handleSendVoucherData}
              disabled={!startDate || !endDate}
            >
              Send
            </Button>
          </Box>
        </Box>
      </Dialog>
    </>
  );
};

export default VoucherSection;
