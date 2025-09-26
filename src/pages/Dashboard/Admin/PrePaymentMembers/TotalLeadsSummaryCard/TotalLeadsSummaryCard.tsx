import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  Message as MessageIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
} from "@mui/icons-material";
import CountUp from "react-countup";
import totalLeadsSummaryIcon from "../../../../../assets/media/gif/total_leads_summary.gif";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./TotalLeadsSummaryCard.scss";

type TotalLeadsSummaryCardProps = {
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
};

interface DailySummary {
  new: number;
  lost: number;
}

interface CurrentMonthData {
  newLeads: number;
  lostLeads: number;
  totalLeads: number;
  dailySummary: Record<string, DailySummary>;
}

interface LeadSummaryResponse {
  previousMonthLeads: number;
  currentMonth: CurrentMonthData;
}

interface DailyDataItem {
  day: number;
  date: string | null;
  sales: number;
  salesPercent: number;
  lost: number;
  lostPercent: number;
}

const TotalLeadsSummaryCard: React.FC<TotalLeadsSummaryCardProps> = ({
  refreshData,
  setRefreshData,
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const [leadData, setLeadData] = useState<LeadSummaryResponse | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ): void => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleToggleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  useEffect(() => {
    fetchLeadSummary();
  }, []);

  useEffect(() => {
    if (refreshData) {
      fetchLeadSummary();
      setRefreshData(false);
    }
  }, [refreshData]);

  const fetchLeadSummary = (): void => {
    setIsLoading(true);

    apiGet(API.GET_LEAD_SUMMARY_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const fetchedData: LeadSummaryResponse = JSON.parse(
            JSON.stringify(response.data)
          );
          setLeadData(fetchedData);
        } else {
          showAlert(message || "Failed to fetch lead summary data", "error");
          setLeadData(null);
        }
        setIsLoading(false);
      })
      .catch(() => {
        showAlert(
          "Error occurred while fetching lead summary. Please try again.",
          "error"
        );
        setIsLoading(false);
      });
  };

  const prepareDailyData = useMemo((): DailyDataItem[] => {
    if (!leadData) return [];

    const { dailySummary } = leadData.currentMonth;
    const dailyDataArray: DailyDataItem[] = [];

    if (dailySummary) {
      Object.keys(dailySummary)
        .sort()
        .forEach((date) => {
          const day: number = parseInt(date.split("-")[2]);
          const { new: newLeads, lost: lostLeads } = dailySummary[date];

          const newPercentage: number =
            leadData.currentMonth.totalLeads > 0
              ? Math.round((newLeads / leadData.currentMonth.totalLeads) * 100)
              : 0;

          const lostPercentage: number =
            leadData.currentMonth.totalLeads > 0
              ? Math.round((lostLeads / leadData.currentMonth.totalLeads) * 100)
              : 0;

          dailyDataArray.push({
            day,
            date,
            sales: newLeads,
            salesPercent: newPercentage,
            lost: lostLeads,
            lostPercent: lostPercentage,
          });
        });
    }

    const daysInCurrentMonth: number = new Date(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
      0
    ).getDate();
    for (let i = 1; i <= daysInCurrentMonth; i++) {
      if (!dailyDataArray.some((item) => item.day === i)) {
        dailyDataArray.push({
          day: i,
          date: null,
          sales: 0,
          salesPercent: 0,
          lost: 0,
          lostPercent: 0,
        });
      }
    }

    dailyDataArray.sort((a, b) => a.day - b.day);

    return dailyDataArray;
  }, [leadData]);

  const processedData = useMemo(() => {
    if (!leadData) return null;

    const { currentMonth, previousMonthLeads } = leadData;
    const { newLeads = 0, lostLeads = 0, totalLeads = 0 } = currentMonth || {};

    const newLeadsPercentage: number =
      totalLeads > 0 ? Math.round((newLeads / totalLeads) * 100) : 0;
    const lostLeadsPercentage: number =
      totalLeads > 0 ? Math.round((lostLeads / totalLeads) * 100) : 0;

    return {
      previousMonthLeads,
      currentMonth: {
        newLeads,
        lostLeads,
        totalLeads,
      },
      newLeadsPercentage,
      lostLeadsPercentage,
    };
  }, [leadData]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const handleSettingsClick = (): void => {
    handleMenuClose();
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  if (isLoading || !processedData) {
    return (
      <Box className="leads-summary-wrapper">
        <Card className={`leads-summary-card loading`}>
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  const {
    previousMonthLeads,
    currentMonth,
    newLeadsPercentage,
    lostLeadsPercentage,
  } = processedData;

  return (
    <Box className="leads-summary-wrapper">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box
        className="blue-line-indicator"
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        onClick={handleMessageClick}
      >
        {showMessageIcon && <MessageIcon className="message-icon" />}
      </Box>

      <Card className={`leads-summary-card`}>
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={totalLeadsSummaryIcon}
                  alt="search"
                  className="filter-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Total Leads Summary
              </Typography>
            </Box>

            <Box className="card-controls">
              <ToggleButtonGroup
                exclusive
                size="small"
                value={showPercentage ? "%" : "#"}
                onChange={handleToggleChange}
                className="toggle-group"
              >
                <ToggleButton value="#" aria-label="numbers">
                  #
                </ToggleButton>
                <ToggleButton value="%" aria-label="percentage">
                  %
                </ToggleButton>
              </ToggleButtonGroup>

              <IconButton
                size="small"
                onClick={handleMenuOpen}
                className="menu-button"
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                <MenuItem onClick={handleSettingsClick}>
                  <Typography variant="body2">Settings</Typography>
                </MenuItem>
              </Menu>
            </Box>
          </Box>

          <Box className="metric-container">
            <Box className="metric-box">
              <Typography
                variant="body2"
                color="text.secondary"
                className="metric-label"
              >
                Previous Leads
              </Typography>
              <Typography variant="body1" className="metric-value">
                <CountUp end={previousMonthLeads} duration={1} />
              </Typography>
            </Box>
            <Box className="metric-box">
              <Typography
                variant="body2"
                color="text.secondary"
                className="metric-label"
              >
                Current Leads
              </Typography>
              <Typography variant="body1" className="metric-value">
                <CountUp end={currentMonth.totalLeads} duration={1} />
              </Typography>
            </Box>
          </Box>

          <Box className="leads-metrics">
            <Box className="new-leads">
              <Box className="leads-data">
                <Typography variant="body2" className="leads-label">
                  New
                </Typography>
                <Typography className="leads-value">
                  {showPercentage ? (
                    `${newLeadsPercentage}%`
                  ) : (
                    <CountUp end={currentMonth.newLeads} duration={1} />
                  )}
                </Typography>
              </Box>
              <ArrowUpwardIcon className="arrow-up" />
            </Box>

            <Box
              className="lost-leads"
              onClick={() => navigate("/dashboard/admin-dashboard/lost-leads")}
            >
              <ArrowDownwardIcon className="arrow-down" />
              <Box className="leads-data">
                <Typography variant="body2" className="leads-label">
                  Lost
                </Typography>
                <Typography className="leads-value">
                  {showPercentage ? (
                    `${lostLeadsPercentage}%`
                  ) : (
                    <CountUp end={currentMonth.lostLeads} duration={1} />
                  )}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box className="chart-container">
            {prepareDailyData.map((day, index) => {
              const value = showPercentage
                ? { sales: day.salesPercent, lost: day.lostPercent }
                : { sales: day.sales, lost: day.lost };

              const hasData: boolean = value.sales > 0 || value.lost > 0;

              return (
                <Box key={index} className="day-column">
                  <Box className="day-bar">
                    {value.sales > 0 && (
                      <Box
                        className="sales-bar"
                        style={{ height: `${Math.min(100, value.sales * 2)}%` }}
                      >
                        {(showPercentage
                          ? value.sales >= 5
                          : value.sales > 0) && (
                          <Typography variant="caption" className="sales-label">
                            {value.sales}
                            {showPercentage ? "%" : ""}
                          </Typography>
                        )}
                      </Box>
                    )}

                    {value.lost > 0 && (
                      <Box
                        className="lost-bar"
                        style={{ height: `${Math.min(100, value.lost * 2)}%` }}
                      >
                        {(showPercentage
                          ? value.lost >= 5
                          : value.lost > 0) && (
                          <Typography variant="caption" className="lost-label">
                            {value.lost}
                            {showPercentage ? "%" : ""}
                          </Typography>
                        )}
                      </Box>
                    )}

                    <Typography
                      variant="caption"
                      className={`day-number ${hasData ? "active" : ""}`}
                    >
                      {day.day}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TotalLeadsSummaryCard;
