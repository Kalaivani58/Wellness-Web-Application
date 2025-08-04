import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  Checkbox,
  Typography,
  IconButton,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { Dayjs } from "dayjs";
import { convertDayjsToTimestamp } from "../../../../../../../utils/TimeUtils";

import "./GoodiesSection.scss";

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

interface GoodieItem {
  id: number;
  name: string;
  sku: string;
  stock: number;
  quantity: number;
}

interface GoodiesSectionProps {
  branchId: number;
  offerCode?: string;
  serviceTypeName?: string;
  targetAudience?: string;
  handleCreateOfferRuleApi: (payload: OfferRulePayload) => void;
}

const GoodiesSection: React.FC<GoodiesSectionProps> = ({
  branchId,
  serviceTypeName,
  targetAudience,
  handleCreateOfferRuleApi,
}) => {
  const [showLifespanDialog, setShowLifespanDialog] = useState(false);
  const [showGoodieDialog, setShowGoodieDialog] = useState(false);

  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [goodies, setGoodies] = useState<GoodieItem[]>([]);
  const [selectedGoodies, setSelectedGoodies] = useState<
    { id: number; quantity: number }[]
  >([]);

  const handleToggleGoodie = (id: number) => {
    setSelectedGoodies((prev) => {
      const exists = prev.find((g) => g.id === id);
      if (exists) {
        return prev.filter((g) => g.id !== id);
      } else {
        const item = goodies.find((g) => g.id === id);
        return item ? [...prev, { id, quantity: item.quantity }] : prev;
      }
    });
  };

  const handleQuantityChange = (id: number, delta: number) => {
    setGoodies((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, item.quantity + delta) }
          : item
      )
    );
    setSelectedGoodies((prev) =>
      prev.map((g) =>
        g.id === id
          ? { ...g, quantity: Math.max(0, (g.quantity || 0) + delta) }
          : g
      )
    );
  };

  const handleSaveGoodies = () => {
    setShowGoodieDialog(false);
  };

  const handleCloseGoodieDialog = () => {
    setShowGoodieDialog(false);
  };

  const handleSendGoodieData = () => {
    const payload: OfferRulePayload = {
      pricingConfig: {},
      flatDiscountConfig: {},
      walletPoints: 0,
      voucherIds: [],
      goodieIds: selectedGoodies.map((item) => ({
        id: item.id,
        quantity: item.quantity,
      })),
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

  useEffect(() => {
    const apiGoodies = [
      { id: 1, name: "Gym Shaker Bottle", sku: "SKU-GYM-SHD1", stock: 120 },
      { id: 2, name: "T-Shirt", sku: "SKU-TSHL-01", stock: 300 },
    ];

    setGoodies(apiGoodies.map((item) => ({ ...item, quantity: 0 })));
  }, []);

  return (
    <>
      <Box className="goodie-points-card">
        <TableContainer component={Paper} className="goodie-table-container">
          <Table className="goodie-table">
            <TableHead>
              <TableRow>
                <TableCell>Service</TableCell>
                <TableCell>Target Audience</TableCell>
                <TableCell align="right">Goodies</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>{serviceTypeName}</TableCell>
                <TableCell>{targetAudience}</TableCell>
                <TableCell align="right">
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      setShowGoodieDialog(true);
                    }}
                  >
                    Choose
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Box className="goodie-next-btn-container">
          <Button
            className="next-button"
            onClick={() => setShowLifespanDialog(true)}
          >
            Next →
          </Button>
        </Box>
      </Box>

      <Dialog
        open={showGoodieDialog}
        onClose={handleCloseGoodieDialog}
        maxWidth="sm"
        fullWidth
        className="goodie-dialog"
      >
        <Box className="goodie-dialog-header">
          <Typography variant="h6">Choose Goodies</Typography>
          <IconButton onClick={handleCloseGoodieDialog} className="close-btn">
            <CloseIcon />
          </IconButton>
        </Box>

        <DialogContent className="goodie-dialog-content">
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell></TableCell>
                  <TableCell>Goodie Item</TableCell>
                  <TableCell>SKU</TableCell>
                  <TableCell>Stock Available</TableCell>
                  <TableCell>No of Items</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {goodies.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedGoodies.some((g) => g.id === item.id)}
                        onChange={() => handleToggleGoodie(item.id)}
                      />
                    </TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.sku}</TableCell>
                    <TableCell>{item.stock}</TableCell>
                    <TableCell>
                      <Box className="quantity-box">
                        <IconButton
                          size="small"
                          onClick={() => handleQuantityChange(item.id, -1)}
                        >
                          <RemoveIcon />
                        </IconButton>
                        <Typography className="quantity-text">
                          {item.quantity}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleQuantityChange(item.id, 1)}
                        >
                          <AddIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>

        <DialogActions className="goodie-dialog-actions">
          <Button
            variant="contained"
            color="success"
            onClick={handleSaveGoodies}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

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
              onClick={handleSendGoodieData}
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

export default GoodiesSection;
