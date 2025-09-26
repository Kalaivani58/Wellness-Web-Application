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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
} from "@mui/material";
import { AccessTime } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import dayjs, { Dayjs } from "dayjs";
import "./MaintenanceSchedule.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import { parseAndFormatUTCDateTime } from "../../../../../../utils/TimeUtils";
import { useDebounce } from "use-debounce";

interface MaintenanceScheduleProps {
  branchId: number | null;
}

interface IssuedOperationalInventoryItem {
  id: number;
  equipmentId: number;
  equipmentName: string;
  issue: string;
  status: string;
  priority: string;
  lastMaintenance: number;
  nextDue: number;
  createdAt: string;
}

const PriorityIndicator = ({ priority }: { priority: string }) => {
  const priorityClass = priority.toLowerCase();
  return (
    <Box className={`priority-indicator ${priorityClass}`}>
      <span className="priority-dot" />
      {priority}
    </Box>
  );
};

const MaintenanceSchedule: React.FC<MaintenanceScheduleProps> = ({
  branchId,
}) => {
  const [selectedDateTime, setSelectedDateTime] = useState<Dayjs | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearchQuery] = useDebounce(search, 500);
  const [issuedOperationalItems, setIssuedOperationalItems] = useState<
    IssuedOperationalInventoryItem[]
  >([]);
  const [priority, setPriority] = useState("High");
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

  const fetchIssuedOperationalInventoryItems = () => {
    const params = new URLSearchParams();
    if (branchId) params.append("branchId", branchId.toString());
    if (priority) params.append("priority", priority);
    if (selectedDateTime)
      params.append(
        "nextDueDate",
        dayjs(selectedDateTime).format("YYYY-MM-DD")
      );
    if (search) params.append("search", debouncedSearchQuery);
    params.append("limit", "10");

    apiGet(`${API.GET_INVENTORY_ISSUED_EQUIPMENTS_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000) {
          setIssuedOperationalItems(res.data.issues || []);
        } else {
          setIssuedOperationalItems([]);
          showAlert(
            res?.status?.message ||
              "Failed to fetch issued operational inventory items.",
            "error"
          );
        }
      })
      .catch(() => {
        setIssuedOperationalItems([]);
        showAlert(
          "Error occurred while fetching issued operational inventory items.",
          "error"
        );
      });
  };

  useEffect(() => {
    fetchIssuedOperationalInventoryItems();
  }, [branchId, debouncedSearchQuery, priority, selectedDateTime]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="schedule-card">
        <Box className="schedule-header">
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
          <Box className="filter-buttons">
            <FormControl size="small" className="filter-select">
              <InputLabel id="priority-label">Priority</InputLabel>
              <Select
                labelId="priority-label"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                displayEmpty
              >
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Low">Low</MenuItem>
              </Select>
            </FormControl>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                value={selectedDateTime}
                onChange={(newDate) => setSelectedDateTime(newDate)}
                inputFormat="DD/MM/YYYY "
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    className="date-select"
                    placeholder="Select Date & Time"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <AccessTime fontSize="small" />
                        </InputAdornment>
                      ),
                      endAdornment: params.InputProps?.endAdornment,
                    }}
                  />
                )}
              />
            </LocalizationProvider>
          </Box>
        </Box>
        <TableContainer component={Paper} className="schedule-table-container">
          <Table aria-label="maintenance schedule table">
            <TableHead>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Equipment</TableCell>
                <TableCell>Issue</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Maintenance</TableCell>
                <TableCell>Next Due</TableCell>
                <TableCell>Priority</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {issuedOperationalItems.map((row, index) => (
                <TableRow key={index + 1}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{row.equipmentName}</TableCell>
                  <TableCell>{row.issue}</TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell>
                    {parseAndFormatUTCDateTime(row.lastMaintenance).date}
                  </TableCell>
                  <TableCell>
                    {parseAndFormatUTCDateTime(row.nextDue).date}
                  </TableCell>
                  <TableCell>
                    <PriorityIndicator priority={row.priority} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </>
  );
};

export default MaintenanceSchedule;
