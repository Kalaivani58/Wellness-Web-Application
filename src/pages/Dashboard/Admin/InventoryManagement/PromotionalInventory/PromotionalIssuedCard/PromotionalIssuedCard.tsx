import React, { useState, useEffect } from "react";
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import "./PromotionalIssuedCard.scss";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import { useDebounce } from "use-debounce";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface PromotionalIssuedCardProps {
  branchId: number | null;
}

interface IssuedInventoryItem {
  id: number;
  itemId: number;
  itemName: string | null;
  sku: string | null;
  issuedTo: number;
  issuedToName: string | null;
  purpose: string;
  serviceId: number | null;
  serviceName: string | null;
  issuedAt: string;
  issuedBy: number;
  issuedByName: string | null;
}


const PromotionalIssuedCard: React.FC<PromotionalIssuedCardProps> = ({
  branchId,
}) => {
  const [selectedDateTime, setSelectedDateTime] = useState<Dayjs | null>(
    dayjs()
  );
  const [search, setSearch] = useState("");
  const [debouncedSearchQuery] = useDebounce(search, 500);
  const [issuedItems, setIssuedItems] = useState<IssuedInventoryItem[]>([]);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("success");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    if (severity !== "error") {
      setIsAlertVisible(true);
      setAlertMessage(message);
      setAlertSeverity(severity);
    }
  };

  const fetchIssuedInventoryItems = () => {
    if (branchId === null) return;

    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    params.append("search", search || "");
    if (selectedDateTime)
      params.append("issuedAt", selectedDateTime.toISOString());
    params.append("limit", "10");

    apiGet(`${API.GET_INVENTORY_ISSUED_ITEMS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && Array.isArray(res.data.issues)) {
          setIssuedItems(res.data.issues as IssuedInventoryItem[]);
        } else {
          setIssuedItems([]);
          showAlert(
            res?.status?.message || "Failed to fetch issued inventory items.",
            "error"
          );
        }
      })
      .catch(() => {
        setIssuedItems([]);
        showAlert(
          "Error occurred while fetching issued inventory items. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    if (branchId !== null) {
      fetchIssuedInventoryItems();
    }
  }, [branchId, debouncedSearchQuery, selectedDateTime]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="issued-inventory-card">
        <Box className="issued-header">
          <TextField
            placeholder="Search"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-bar"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <img src={searchGif} alt="search" className="search-icon" />
                </InputAdornment>
              ),
              endAdornment: search && (
                <InputAdornment position="end">
                  <IconButton onClick={() => setSearch("")} size="small">
                    <CloseIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={selectedDateTime}
              onChange={(newDate) => setSelectedDateTime(newDate)}
              inputFormat="DD/MM/YYYY"
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  className="date-select"
                  placeholder="Select Date"
                  
                />
              )}
            />
          </LocalizationProvider>
        </Box>

        <TableContainer component={Paper} className="issued-table-container">
          <Table aria-label="issued inventory table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Item Name</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Issued to</TableCell>
                <TableCell>Purpose</TableCell>
                <TableCell>Service</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Issued By</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {issuedItems.map((row, index) => (
                <TableRow key={index + 1}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.itemName}</TableCell>
                  <TableCell>{row.sku}</TableCell>
                  <TableCell>{row.issuedToName}</TableCell>
                  <TableCell>{row.purpose}</TableCell>
                  <TableCell>{row.serviceName}</TableCell>
                  <TableCell>{row.issuedAt}</TableCell>
                  <TableCell>{row.issuedByName}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </>
  );
};

export default PromotionalIssuedCard;
