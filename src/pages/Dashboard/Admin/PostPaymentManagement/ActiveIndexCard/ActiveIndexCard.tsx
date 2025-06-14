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
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
  Chip,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import MessageIcon from "@mui/icons-material/Message";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import MaleIcon from "@mui/icons-material/Male";
import FemaleIcon from "@mui/icons-material/Female";
import activeIndexIcon from "../../../../../assets/media/gif/active_index_icon.gif";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./ActiveIndexCard.scss";

type ActiveIndexCardProps = {
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
};

interface ActiveIndexData {
  totalCustomers: number;
  activeCustomers: number;
  inactiveCustomers: number;
  activeMale: number;
  activeFemale: number;
  inactiveMale: number;
  inactiveFemale: number;
}

type ChartView = 'active' | 'inactive' | null;
const CHART_COLORS = {
  active: {
    stroke: "rgba(112, 134, 253, 1)",
    fill: "rgba(112, 134, 253, 0.6)"
  },
  inactive: {
    stroke: "rgba(255, 174, 76, 1)",
    fill: "rgba(255, 174, 76, 0.6)"
  }
};

const ACTIVITY_LEVELS = {
  active: {
    high: [85, 70, 50],
    medium: [60, 80, 65],
    low: [25, 35, 40]
  },
  inactive: {
    high: [40, 30, 20],
    medium: [55, 45, 35],
    low: [60, 70, 80]
  }
};

const CustomRadarTooltip = (props: any) => {
  const { active, payload, label, demographics } = props;

  if (active && payload && payload.length > 0 && payload[0].name === 'Activity' && demographics) {
    const currentViewLabel = demographics.view === 'active' ? 'Active' : 'Inactive';
    return (
      <Box className="custom-radar-tooltip">
        <Box className="tooltip-item">
          <MaleIcon sx={{ fontSize: 16, color: "rgba(2, 152, 226, 1)" }} />
          <Typography variant="caption">
            Male: {demographics.male}
          </Typography>
        </Box>
        <Box className="tooltip-item">
          <FemaleIcon sx={{ fontSize: 16, color: "rgba(230, 0, 127, 1)" }} />
          <Typography variant="caption">
            Female: {demographics.female}
          </Typography>
        </Box>
      </Box>
    );
  }
  return null;
};

const ActiveIndexCard: React.FC<ActiveIndexCardProps> = ({ refreshData, setRefreshData }) => {
  const navigate = useNavigate();
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [chartView, setChartView] = useState<ChartView>('active');

  const [activeIndexData, setActiveIndexData] = useState<ActiveIndexData>({
    totalCustomers: 0,
    activeCustomers: 0,
    inactiveCustomers: 0,
    activeMale: 0,
    activeFemale: 0,
    inactiveMale: 0,
    inactiveFemale: 0,
  });

  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const chartConfig = useMemo(() => {
    const total = activeIndexData.activeCustomers + activeIndexData.inactiveCustomers;
    const currentView = chartView || 'active';
    const currentCount = currentView === 'active' ? activeIndexData.activeCustomers : activeIndexData.inactiveCustomers;
    const percentage = total > 0 ? (currentCount / total) * 100 : 0;
    let levelIndex = 0;
    if (percentage >= 70) levelIndex = 0;
    else if (percentage >= 50) levelIndex = 1;
    else levelIndex = 2;

    const levels = ACTIVITY_LEVELS[currentView];

    return {
      colors: CHART_COLORS[currentView],
      data: [
        { subject: 'High', value: levels.high[levelIndex] },
        { subject: 'Medium', value: levels.medium[levelIndex] },
        { subject: 'Low', value: levels.low[levelIndex] }
      ],
      demographics: {
        male: currentView === 'active' ? activeIndexData.activeMale : activeIndexData.inactiveMale,
        female: currentView === 'active' ? activeIndexData.activeFemale : activeIndexData.inactiveFemale,
        view: currentView
      }
    };
  }, [activeIndexData, chartView]);

  const renderCustomLabel = (props: any) => {
    const { x, y, stroke, value, cx, cy } = props;
    if (x === undefined || y === undefined || cx === undefined || cy === undefined) {
      return null;
    }
    const labelOffset = 18;
    const angle = Math.atan2(y - cy, x - cx);
    const labelX = x + labelOffset * Math.cos(angle);
    const labelY = y + labelOffset * Math.sin(angle);

    return (
      <text
        x={labelX}
        y={labelY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={8}
        fill={stroke}
        fontWeight={400}
      >
        {value}
      </text>
    );
  };

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ): void => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const fetchActiveIndexData = (): void => {
    setLoading(true);

    apiGet(API.ACTIVE_INDEX_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000 && response?.data) {
          const {
            totalCustomers,
            activeCustomers,
            inactiveCustomers,
            activeMale = 60,
            activeFemale = 60,
            inactiveMale = 40,
            inactiveFemale = 40
          } = response.data;

          setActiveIndexData({
            totalCustomers: totalCustomers || 0,
            activeCustomers: activeCustomers || 0,
            inactiveCustomers: inactiveCustomers || 0,
            activeMale,
            activeFemale,
            inactiveMale,
            inactiveFemale,
          });
        } else {

          setActiveIndexData({
            totalCustomers: 200,
            activeCustomers: 120,
            inactiveCustomers: 80,
            activeMale: 60,
            activeFemale: 60,
            inactiveMale: 40,
            inactiveFemale: 40,
          });

          if (message) {
            showAlert(message, "error");
          }
        }
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        setActiveIndexData({
          totalCustomers: 200,
          activeCustomers: 120,
          inactiveCustomers: 80,
          activeMale: 60,
          activeFemale: 60,
          inactiveMale: 40,
          inactiveFemale: 40,
        });
        showAlert(
          "Error occurred while fetching active index data. Using default values.",
          "warning"
        );
        console.error("Active Index API Error:", error);
      });
  };

  useEffect(() => {
    fetchActiveIndexData();
  }, []);

  useEffect(() => {
    if (refreshData) {
      fetchActiveIndexData();
      setRefreshData(false);
    }
  }, [refreshData, setRefreshData]);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const handleToggleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMessageClick = (): void => {
    showAlert("Message functionality is not implemented yet", "info");
  };

  const handleChipClick = (view: ChartView): void => {
    setChartView(view);
  };

  if (loading) {
    return (
      <Box className="active-index-wrapper">
        <Card className="active-index-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="active-index-wrapper">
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

      <Card className="active-index-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={activeIndexIcon}
                  alt="Active Index Icon"
                  className="active-index-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Active Index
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
                onClick={handleMenuClick}
                className="menu-button"
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                <MenuItem onClick={handleMenuClose}>Settings</MenuItem>
              </Menu>
            </Box>
          </Box>

          <Box className="chart-stats-container">
            <Box className="chart-container">
              <ResponsiveContainer width="90%" height="100%">
                <RadarChart
                  data={chartConfig.data}
                  cx="50%"
                  cy="55%"
                  outerRadius="95%"
                  margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                >
                  <PolarGrid stroke="#e0e0e0" strokeWidth={1} />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fontSize: 12, fill: '#000', fontWeight: 500 }}
                    tickFormatter={(value) => value}
                  />
                  <PolarRadiusAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: '#999', dy: 5, dx: 10 }}
                    tickCount={6}
                    angle={90}
                    orientation="middle"
                    axisLine={false}
                    tickLine={false}
                  />
                  <Radar
                    name="Activity"
                    dataKey="value"
                    stroke={chartConfig.colors.stroke}
                    fill={chartConfig.colors.fill}
                    fillOpacity={1}
                    strokeWidth={2}
                    dot={{
                      fill: chartConfig.colors.stroke,
                      stroke: '#fff',
                      strokeWidth: 1,
                      r: 4
                    }}
                    label={renderCustomLabel}
                  />
                  <Tooltip content={<CustomRadarTooltip demographics={chartConfig.demographics} />} />
                </RadarChart>
              </ResponsiveContainer>
            </Box>

            <Box className="stats-container">
              <>
                <Box className="total-clients-section">
                  <Typography className="total-clients-label">
                    Total Clients
                  </Typography>
                  <Typography className="total-clients-value">
                    <CountUp end={activeIndexData.totalCustomers} duration={1.5} />
                  </Typography>
                </Box>
                <Box className="status-chips">
                  <Chip
                    label={
                      <>
                        <span style={{
                          color: chartView === 'active' ? '#d1d8ff' : '#7086FD',
                          marginRight: '3px',
                          fontSize: '1em',
                          lineHeight: '1'
                        }}>●</span>
                        {`Active (${showPercentage
                          ? activeIndexData.totalCustomers > 0 ? Math.round((activeIndexData.activeCustomers / activeIndexData.totalCustomers) * 100) + '%' : '0%'
                          : activeIndexData.activeCustomers
                          })`}
                      </>
                    }
                    className={`status-chip active-chip ${chartView === 'active' ? 'selected' : ''}`}
                    onClick={() => handleChipClick('active')}
                    clickable
                  />
                  <Chip
                    label={
                      <>
                        <span style={{
                          color: chartView === 'inactive' ? '#ffc987' : '#FFAE4C',
                          marginRight: '3px',
                          fontSize: '1em',
                          lineHeight: '1'
                        }}>●</span>
                        {`Inactive (${showPercentage
                          ? activeIndexData.totalCustomers > 0 ? Math.round((activeIndexData.inactiveCustomers / activeIndexData.totalCustomers) * 100) + '%' : '0%'
                          : activeIndexData.inactiveCustomers
                          })`}
                      </>
                    }
                    className={`status-chip inactive-chip ${chartView === 'inactive' ? 'selected' : ''}`}
                    onClick={() => handleChipClick('inactive')}
                    clickable
                  />
                </Box>
              </>

            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ActiveIndexCard;