import React, { useState, useEffect } from "react";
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
} from "@mui/icons-material";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import lostReasonIcon from "../../../../../assets/media/gif/reason_for_lost_card.gif";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./LostReasonCard.scss";

interface LostReasonData {
  totalLostCustomers: number;
  reachedForFeedback: number;
  reasons: {
    id: number;
    reason: string;
    count: number;
  }[];
}

interface ChartDataItem {
  name: string;
  value: number;
  color: string;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ChartDataItem;
  }>;
}

interface LostReasonCardProps {
  onSettingsClick?: () => void;
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
}

const COLOR_PALETTE = [
  "#7086FD",
  "#6FD195",
  "#FFAE4C",
  "#FF4C4C",
  "#ff4cf6",
  "#07DBFA",
  "#988AFC",
];

const LostReasonCard: React.FC<LostReasonCardProps> = ({
  onSettingsClick = () => {},
  refreshData,
  setRefreshData,
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [lostReasonData, setLostReasonData] = useState<LostReasonData>({
    totalLostCustomers: 0,
    reachedForFeedback: 0,
    reasons: [],
  });
  const [masterReasons, setMasterReasons] = useState<string[]>([]);
  const [reasonColorMap, setReasonColorMap] = useState<Record<string, string>>(
    {}
  );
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

  const fetchLostReasons = () => {
    apiGet(API.GET_LOST_REASONS)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const reasons =
            response?.data.reasons || response?.data.lostReasons || [];
          const reasonNames = reasons.map((r: any) => r.reason);
          setMasterReasons(reasonNames);

          const colorMap: Record<string, string> = {};
          reasonNames.forEach((reason: string, index: number) => {
            colorMap[reason] = COLOR_PALETTE[index % COLOR_PALETTE.length];
          });
          setReasonColorMap(colorMap);
        } else {
          setMasterReasons([]);
          setReasonColorMap({});
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setMasterReasons([]);
        setReasonColorMap({});
        showAlert(
          "Error occurred while fetching lost reasons. Please try again.",
          "error"
        );
      });
  };

  const getChartData = (): ChartDataItem[] => {
    const reasonsList = masterReasons.length > 0 ? masterReasons : [];

    if (!lostReasonData.reasons || lostReasonData.reasons.length === 0) {
      return reasonsList.map((reason) => ({
        name: reason,
        value: 0,
        color: getColorForReason(reason),
      }));
    }

    const totalFeedbackCount = lostReasonData.reasons.reduce(
      (sum, reason) => sum + reason.count,
      0
    );

    const reasonMap: Record<string, number> = {};
    lostReasonData.reasons.forEach((reason) => {
      reasonMap[reason.reason] = reason.count;
    });

    return reasonsList.map((reason) => {
      const count = reasonMap[reason] || 0;
      const percentage =
        totalFeedbackCount > 0 ? (count / totalFeedbackCount) * 100 : 0;

      return {
        name: reason,
        value: showPercentage ? Number(percentage.toFixed(0)) : count,
        color: getColorForReason(reason),
      };
    });
  };

  const getColorForReason = (reasonName: string): string => {
    return reasonColorMap[reasonName] || "#9e9e9e";
  };

  const fetchLostReasonData = (): void => {
    setLoading(true);

    apiGet(API.GET_LOST_REASONS_COUNT)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data = response?.data;
          setLostReasonData(data);
        } else {
          setLostReasonData({
            totalLostCustomers: 0,
            reachedForFeedback: 0,
            reasons: [],
          });
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setLostReasonData({
          totalLostCustomers: 0,
          reachedForFeedback: 0,
          reasons: [],
        });
        showAlert(
          "Error occurred while fetching lost reason data. Please try again.",
          "error"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLostReasons();
    fetchLostReasonData();
  }, []);

  useEffect(() => {
    if (refreshData) {
      fetchLostReasonData();
      setRefreshData(false);
    }
  }, [refreshData]);
  const handleToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonButton>): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const handleSettingsClick = (): void => {
    onSettingsClick();
    handleMenuClose();
  };

  const handleMessageClick = (): void => {
    showAlert("Message dialog would open here", "info");
  };

  const getTotalFeedbackCount = (): number => {
    return lostReasonData.reasons.reduce(
      (sum, reason) => sum + reason.count,
      0
    );
  };
  const getLongestLabelWidth = () => {
    const longestLabel = getChartData().reduce(
      (longest, item) =>
        item.name.length > longest.length ? item.name : longest,
      ""
    );
    return Math.min(Math.max(longestLabel.length * 0.4, 4), 7) + "rem";
  };

  const CustomTooltip: React.FC<TooltipProps> = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;

      let tooltipStyle = {};
      if (data.name === "Poor Customer Service") {
        tooltipStyle = {
          transform: "translateX(-90%)",
        };
      } else if (data.name === "Better Competitor Offer") {
        tooltipStyle = {
          transform: "translateX(-80%)",
        };
      } else if (data.name === "No Longer Interested") {
        tooltipStyle = {
          transform: "translateX(-85%)",
        };
      }

      return (
        <Box className="custom-tooltip" style={tooltipStyle}>
          <Box className="tooltip-header">
            <Box
              className="color-indicator"
              sx={{ backgroundColor: data.color }}
            />
            <Typography variant="caption" className="tooltip-title">
              {data.name}
            </Typography>
          </Box>
          <Typography variant="body2" className="tooltip-value">
            {showPercentage ? `${data.value}%` : data.value}
          </Typography>
        </Box>
      );
    }
    return null;
  };
  if (loading) {
    return (
      <Box className="lost-reason-wrapper">
        <Card className="loading-card">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="lost-reason-wrapper">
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

      <Card className="chart-card lost-reason-chart">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="title-container">
              <Box className="icon-container">
                <img
                  src={lostReasonIcon}
                  alt="Lost Reason Icon"
                  className="lost-reason-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="card-title">
                Reason for Loss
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
            <Box className="lost-metrics">
              <Typography
                variant="body2"
                color="text.secondary"
                className="metric-label"
              >
                Total Lost Customer
              </Typography>
              <Typography variant="h6" className="metric-value">
                <CountUp
                  end={lostReasonData.totalLostCustomers}
                  duration={1.5}
                  separator=","
                  prefix=""
                />
              </Typography>
            </Box>
            <Box className="feedback-metrics">
              <Typography
                variant="body2"
                color="text.secondary"
                className="metric-label"
              >
                Reached for Feedback
              </Typography>
              <Typography variant="h6" className="metric-value feedback-value">
                <CountUp
                  end={lostReasonData.reachedForFeedback}
                  duration={1.5}
                  separator=","
                  prefix=""
                />
              </Typography>
            </Box>
          </Box>
          <Box className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={getChartData()}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={115}
                  paddingAngle={0}
                  stroke="none"
                  strokeWidth={0}
                  isAnimationActive={true}
                >
                  {getChartData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  content={<CustomTooltip />}
                  wrapperStyle={{ zIndex: 1000 }}
                  cursor={{ fill: "transparent" }}
                  allowEscapeViewBox={{ x: true, y: true }}
                />
              </PieChart>
            </ResponsiveContainer>

            <Box className="center-stats">
              <Typography
                variant="body2"
                color="text.secondary"
                className="center-label"
              >
                Total Reasons
              </Typography>
              <Typography className="center-value">
                {getTotalFeedbackCount()}
              </Typography>
            </Box>

            <Box className="legend-container">
              <Box className="legend-row">
                {getChartData()
                  .slice(0, 2)
                  .map((item) => (
                    <Box key={item.name} className="legend-item">
                      <Box
                        className="legend-color"
                        sx={{
                          backgroundColor: item.color,
                          width: "0.5rem",
                          height: "0.5rem",
                          borderRadius: "50%",
                          marginTop: "0.25rem",
                          minWidth: "0.5rem",
                          minHeight: "0.5rem",
                          display: "block",
                        }}
                      />
                      <Box
                        className="legend-content"
                        style={{
                          gridTemplateColumns: `${getLongestLabelWidth()} auto minmax(1.5rem, auto)`,
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          className="legend-name"
                        >
                          {item.name}
                        </Typography>
                        <Typography variant="caption" className="legend-colon">
                          :
                        </Typography>
                        <Typography
                          variant="caption"
                          className="legend-value"
                          style={{
                            color: item.color,
                            fontWeight: 700,
                          }}
                        >
                          {showPercentage ? `${item.value}%` : item.value}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
              </Box>

              <Box className="legend-row">
                {getChartData()
                  .slice(2, 4)
                  .map((item) => (
                    <Box key={item.name} className="legend-item">
                      <Box
                        className="legend-color"
                        sx={{
                          backgroundColor: item.color,
                          width: "0.5rem",
                          height: "0.5rem",
                          borderRadius: "50%",
                          marginTop: "0.25rem",
                          minWidth: "0.5rem",
                          minHeight: "0.5rem",
                          display: "block",
                        }}
                      />
                      <Box
                        className="legend-content"
                        style={{
                          gridTemplateColumns: `${getLongestLabelWidth()} auto minmax(1.5rem, auto)`,
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          className="legend-name"
                        >
                          {item.name}
                        </Typography>
                        <Typography variant="caption" className="legend-colon">
                          :
                        </Typography>
                        <Typography
                          variant="caption"
                          className="legend-value"
                          style={{
                            color: item.color,
                            fontWeight: 700,
                          }}
                        >
                          {showPercentage ? `${item.value}%` : item.value}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
              </Box>

              <Box className="legend-row">
                {getChartData()
                  .slice(4, 6)
                  .map((item) => (
                    <Box key={item.name} className="legend-item">
                      <Box
                        className="legend-color"
                        sx={{
                          backgroundColor: item.color,
                          width: "0.5rem",
                          height: "0.5rem",
                          borderRadius: "50%",
                          marginTop: "0.25rem",
                          minWidth: "0.5rem",
                          minHeight: "0.5rem",
                          display: "block",
                        }}
                      />
                      <Box
                        className="legend-content"
                        style={{
                          gridTemplateColumns: `${getLongestLabelWidth()} auto minmax(1.5rem, auto)`,
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          className="legend-name"
                        >
                          {item.name}
                        </Typography>
                        <Typography variant="caption" className="legend-colon">
                          :
                        </Typography>
                        <Typography
                          variant="caption"
                          className="legend-value"
                          style={{
                            color: item.color,
                            fontWeight: 700,
                          }}
                        >
                          {showPercentage ? `${item.value}%` : item.value}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
              </Box>

              {getChartData()[6] && (
                <Box
                  className="legend-row"
                  sx={{ justifyContent: "center", paddingLeft: "5rem" }}
                >
                  <Box
                    key={getChartData()[6].name}
                    className="legend-item"
                    sx={{
                      width: "10rem",
                      marginLeft: "0.5rem",
                      marginRight: "0.5rem",
                    }}
                  >
                    <Box
                      className="legend-color"
                      sx={{
                        backgroundColor: getChartData()[6].color,
                        width: "0.5rem",
                        height: "0.5rem",
                        borderRadius: "50%",
                        marginTop: "0.25rem",
                        minWidth: "0.5rem",
                        minHeight: "0.5rem",
                        display: "block",
                      }}
                    />
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "nowrap",
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxWidth: getLongestLabelWidth(),
                          marginLeft: "0.2rem",
                          marginRight: 0,
                        }}
                      >
                        {getChartData()[6].name}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          margin: "0 0.05rem",
                          fontWeight: 700,
                        }}
                      >
                        :
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: getChartData()[6].color,
                          fontWeight: 700,
                          marginLeft: "0.05rem",
                        }}
                      >
                        {showPercentage
                          ? `${getChartData()[6].value}%`
                          : getChartData()[6].value}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LostReasonCard;
