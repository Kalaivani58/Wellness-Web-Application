import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Box,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  SelectChangeEvent,
} from "@mui/material";
import { CheckBoxOutlineBlank } from "@mui/icons-material";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./SurveyTable.scss";
import searchGif from "../../../../../../../src/assets/media/gif/search.gif";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

interface SurveyTableProps {
  branchId: number;
}

const tableData = [
  {
    sno: 1,
    avatar: "",
    memberName: "Nithish",
    memberId: "848392",
    serviceType: "PT session",
    category: "Customer",
    surveyName: "Cricket Training Camp",
    confidenceLevel: "High",
    submissionDate: "16/05/2025",
    status: "Pending",
  },
  {
    sno: 2,
    avatar: "",
    memberName: "Kalaivani",
    memberId: "848393",
    serviceType: "Classes",
    category: "Customer",
    surveyName: "Fitness Workshop",
    confidenceLevel: "---",
    submissionDate: "---",
    status: "Pending",
  },
  {
    sno: 3,
    avatar: "",
    memberName: "Mithun",
    memberId: "EM_501",
    serviceType: "PT session",
    category: "Employee",
    surveyName: "Yoga Bootcamp",
    confidenceLevel: "Medium",
    submissionDate: "16/05/2025",
    status: "Completed",
  },
];

const StatusDisplay = ({ status }: { status: string }) => (
  <Box className={`survey-table-status-cell ${status.toLowerCase()}`}>
    <span className="survey-table-status-dot"></span>
    {status}
  </Box>
);

const SurveyTable: React.FC<SurveyTableProps> = ({ branchId }) => {
  const [category, setCategory] = useState("");
  const [audience, setAudience] = useState("");
  const [status, setStatus] = useState("default");
  const [search, setSearch] = useState("");
  const [surveyAudiences, setSurveyAudiences] = useState<string[]>([]);
  const [surveyCategories, setSurveyCategories] = useState<string[]>([]);

  const [dateFilter, setDateFilter] = useState<string | null>(null);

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

  const handleCategoryChange = (event: SelectChangeEvent) => {
    setCategory(event.target.value as string);
  };

  const handleAudienceChange = (event: SelectChangeEvent) => {
    setAudience(event.target.value as string);
  };

  const fetchSurveyAudience = () => {
    apiGet(API.GET_SURVEY_AUDIENCE_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setSurveyAudiences(response?.data || []);
          if (response?.data.length > 0) {
            setAudience(response?.data[0]);
          }
        } else {
          setSurveyAudiences([]);
          showAlert(message || "Failed to fetch survey audiences", "error");
        }
      })
      .catch(() => {
        setSurveyAudiences([]);
        showAlert("Error occurred while fetching survey audiences", "error");
      });
  };

  const fetchSurveyCategories = () => {
    apiGet(API.GET_SURVEY_CATEGORIES_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setSurveyCategories(response?.data || []);
          if (response?.data.length > 0) {
            setCategory(response?.data[0]);
          }
        } else {
          setSurveyCategories([]);
          showAlert(message || "Failed to fetch survey categories", "error");
        }
      })
      .catch(() => {
        setSurveyCategories([]);
        showAlert("Error occurred while fetching survey categories", "error");
      });
  };

  useEffect(() => {
    fetchSurveyAudience();
    fetchSurveyCategories();
  }, [branchId]);

  //   const fetchSurveyResponses = () => {
  //     const params = {
  //       search: "Customer Feedback",
  //       serviceType: "Customer",
  //       category: "Feedback",
  //       dateRangeStart: "2025-10-01",
  //       dateRangeEnd: "2025-10-02",
  //     };

  //     const queryString = new URLSearchParams(
  //       Object.entries(params).filter(([_, v]) => v !== undefined && v !== null)
  //     ).toString();

  //     apiGet(`${API.GET_SURVEY_RESPONSES_API}?branchId=${branchId}${queryString}`)
  //       .then((response) => {
  //         const statusCode: number = response?.status?.code;
  //         const message: string = response?.status?.message;

  //         if (statusCode === 1000) {
  //           const responses: SurveyResponse[] = response?.data || [];
  //           setSurveyResponses(responses);
  //         } else {
  //           setSurveyResponses([]);
  //           showAlert(message || "Failed to fetch survey responses", "error");
  //         }
  //       })
  //       .catch(() => {
  //         setSurveyResponses([]);
  //         showAlert("Error occurred while fetching survey responses", "error");
  //       });
  //   };

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="survey-table-card">
        <CardContent>
          <Box className="survey-table-header">
            <TextField
              placeholder="Search"
              size="small"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="survey-table-search-bar"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img
                      src={searchGif}
                      alt="search"
                      className="survey-table-search-icon"
                    />
                  </InputAdornment>
                ),
              }}
            />

            <Box className="survey-table-filters-container">
              <FormControl size="small" className="survey-table-filter-select">
                <Select
                  value={category}
                  onChange={handleCategoryChange}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return <span style={{ opacity: 0.9 }}>Category</span>;
                    }
                    return selected;
                  }}
                >
                  {surveyCategories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={dateFilter}
                  onChange={(newDate) => setDateFilter(newDate)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Date"
                      placeholder="Select Date"
                      size="small"
                      className="survey-table-filter-select date-picker-input"
                    />
                  )}
                />
              </LocalizationProvider>

              <FormControl size="small" className="survey-table-filter-select">
                <Select
                  value={audience}
                  onChange={handleAudienceChange}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ opacity: 0.9 }}>
                          Who Should receive this Survey
                        </span>
                      );
                    }
                    return selected;
                  }}
                >
                  {surveyAudiences.map((audience) => (
                    <MenuItem key={audience} value={audience}>
                      {audience}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" className="survey-table-filter-select">
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  displayEmpty
                >
                  <MenuItem value="default" disabled>
                    <CheckBoxOutlineBlank fontSize="small" /> Status
                  </MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead className="survey-table-head">
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Member Name</TableCell>
                  <TableCell>Member ID</TableCell>
                  <TableCell>Service Type</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Survey Name</TableCell>
                  <TableCell>Confidence Level</TableCell>
                  <TableCell>Submission Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tableData.map((row) => (
                  <TableRow key={row.sno}>
                    <TableCell>{row.sno}</TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Avatar
                          sx={{
                            width: "1.5rem",
                            height: "1.5rem",
                            mr: "0.5rem",
                            fontSize: "0.8rem",
                          }}
                        >
                          {row.memberName.charAt(0)}
                        </Avatar>
                        {row.memberName}
                      </Box>
                    </TableCell>
                    <TableCell>{row.memberId}</TableCell>
                    <TableCell>{row.serviceType}</TableCell>
                    <TableCell>{row.category}</TableCell>
                    <TableCell>{row.surveyName}</TableCell>
                    <TableCell>{row.confidenceLevel}</TableCell>
                    <TableCell>{row.submissionDate}</TableCell>
                    <TableCell>
                      <StatusDisplay status={row.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
};

export default SurveyTable;
