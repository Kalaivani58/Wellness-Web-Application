import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
} from "@mui/material";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import MessageIcon from "@mui/icons-material/Message";
import EngagementMetricsIcon from "../../../../../assets/media/gif/engagement_metrics_icon.gif";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import MaleIcon from "@mui/icons-material/Male";
import FemaleIcon from "@mui/icons-material/Female";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from "recharts";
import "./EngagementMetricsCard.scss";

interface EngagementDataType {
  totalClients: number;
  maleClients: number;
  femaleClients: number;
  numberOfEvents: number;
  eventList: string[];
  registered: number;
  registeredMale: number;
  registeredFemale: number;
  participated: number;
  participatedMale: number;
  participatedFemale: number;
  penetrationRate: number;
  participationRate: number;
}

interface EngagementMetricsCardProps {
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
  branchId?: number | null;
}
const getInitialData = (): EngagementDataType => ({
  totalClients: 0,
  maleClients: 0,
  femaleClients: 0,
  numberOfEvents: 0,
  eventList: [],
  registered: 0,
  registeredMale: 0,
  registeredFemale: 0,
  participated: 0,
  participatedMale: 0,
  participatedFemale: 0,
  penetrationRate: 0,
  participationRate: 0,
});
const EngagementMetricsCard: React.FC<EngagementMetricsCardProps> = ({
  refreshData,
  setRefreshData,
  branchId,
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState<
    number | null
  >(null);
  const [showDemographics, setShowDemographics] = useState<boolean>(false);
  const [participationModalOpen, setParticipationModalOpen] =
    useState<boolean>(false);
  const [demographicData, setDemographicData] = useState<{
    male: number;
    female: number;
  } | null>(null);
  const [engagementData, setEngagementData] = useState<EngagementDataType>(
    getInitialData()
  );
  const participationData = engagementData.eventList.map((event) => ({
    event,
    registered:
      Math.floor(Math.random() * (engagementData.totalClients / 2)) + 50,
    engaged: Math.floor(Math.random() * 100),
  }));
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");
  const showAlert = useCallback(
    (
      message: string,
      severity: "error" | "warning" | "info" | "success"
    ): void => {
      setIsAlertVisible(true);
      setAlertMessage(message);
      setAlertSeverity(severity);
    },
    []
  );
  const chartData = useMemo(() => {
    const participatedValue = engagementData.participated;
    const registeredOnlyValue =
      engagementData.registered - engagementData.participated;
    const notRegisteredValue =
      engagementData.totalClients - engagementData.registered;
    const finalRegisteredOnly = Math.max(0, registeredOnlyValue);
    const finalNotRegistered = Math.max(0, notRegisteredValue);

    return [
      {
        name: "Participated",
        value: participatedValue,
        color: "rgba(100, 207, 246, 1)",
      },
      {
        name: "Registered Only",
        value: finalRegisteredOnly,
        color: "rgba(152, 138, 252, 1)",
      },
      {
        name: "Not Registered",
        value: finalNotRegistered,
        color: "rgba(217, 217, 217, 1)",
      },
    ];
  }, [engagementData]);

  const fetchEngagementData = useCallback((): void => {
    if (!branchId) {
      setLoading(false);
      setEngagementData(getInitialData());
      return;
    }

    setLoading(true);
    const params = `?branchId=${branchId}`;
    apiGet(`${API.ENGAGEMENT_METRICS_API}${params}`)
      .then((response) => {
        if (response?.status?.code === 1000) {
          setEngagementData(response.data);
        } else {
          showAlert(
            response?.status?.message || "Failed to fetch engagement data",
            "error"
          );
          setEngagementData(getInitialData());
        }
      })
      .catch((error) => {
        showAlert("An error occurred while fetching engagement data.", "error");
        setEngagementData(getInitialData());
      })
      .finally(() => {
        setLoading(false);
      });
  }, [branchId, showAlert]);

  useEffect(() => {
    fetchEngagementData();
  }, [branchId, fetchEngagementData]);

  useEffect(() => {
    if (refreshData) {
      fetchEngagementData();
      setRefreshData(false);
    }
  }, [refreshData, setRefreshData, fetchEngagementData]);

  const handleSegmentClick = (data: any, index: number) => {
    if (event) {
      event.stopPropagation();
    }
    if (selectedSegmentIndex === index) {
      setSelectedSegmentIndex(null);
      setShowDemographics(false);
      setDemographicData(null);
    } else {
      setSelectedSegmentIndex(index);
      setShowDemographics(true);

      let demographics = { male: 0, female: 0 };
      if (index === 0) {
        demographics = {
          male: engagementData.participatedMale,
          female: engagementData.participatedFemale,
        };
      } else if (index === 1) {
        demographics = {
          male: engagementData.registeredMale - engagementData.participatedMale,
          female:
            engagementData.registeredFemale - engagementData.participatedFemale,
        };
      } else if (index === 2) {
        demographics = {
          male: engagementData.maleClients - engagementData.registeredMale,
          female:
            engagementData.femaleClients - engagementData.registeredFemale,
        };
      }
      setDemographicData(demographics);
    }
  };

  const ParticipationModal = () => {
    const MAX_BARS_NO_SCROLL = 10;
    const BAR_ACTUAL_SIZE = 60;
    const DESIRED_GAP_BETWEEN_BARS = 40;
    const MIN_PX_PER_ITEM_SLOT = BAR_ACTUAL_SIZE + DESIRED_GAP_BETWEEN_BARS;
    const needsScroll = participationData.length > MAX_BARS_NO_SCROLL;
    const responsiveContainerMinWidth = needsScroll
      ? participationData.length * MIN_PX_PER_ITEM_SLOT
      : undefined;
    const Y_AXIS_WIDTH = 75;
    const X_AXIS_CONFIG_HEIGHT = 90;
    const CHART_TOP_MARGIN_FOR_X_AXIS = 10;
    const Y_AXIS_CHART_TOP_OFFSET = X_AXIS_CONFIG_HEIGHT;
    const CHART_BOTTOM_MARGIN = 40;
    const MAIN_CHART_RIGHT_MARGIN = 30;
    const Y_AXIS_LABEL_HORIZONTAL_OFFSET = 15;

    const CustomBarShapeForParticipation = (props: any) => {
      const { fill, x, y, width, height, radius } = props;

      if (width === 0 || Math.abs(height) === 0) {
        return null;
      }

      const newY = height < 0 ? y + height : y;
      const absHeight = Math.abs(height);

      const highlightHeight = Math.min(4, absHeight / 3);
      const mainBarHeight = absHeight - highlightHeight;

      const [
        overallTopLeftRadius,
        overallTopRightRadius,
        overallBottomRightRadius,
        overallBottomLeftRadius,
      ] = radius;
      if (absHeight < 10) {
        const combinedPath = `
          M${x + overallTopLeftRadius},${newY}
          L${x + width - overallTopRightRadius},${newY}
          A${overallTopRightRadius},${overallTopRightRadius},0,0,1,${
          x + width
        },${newY + overallTopRightRadius}
          L${x + width},${newY + absHeight - overallBottomRightRadius}
          A${overallBottomRightRadius},${overallBottomRightRadius},0,0,1,${
          x + width - overallBottomRightRadius
        },${newY + absHeight}
          L${x + overallBottomLeftRadius},${newY + absHeight}
          A${overallBottomLeftRadius},${overallBottomLeftRadius},0,0,1,${x},${
          newY + absHeight - overallBottomLeftRadius
        }
          L${x},${newY + overallTopLeftRadius}
          A${overallTopLeftRadius},${overallTopLeftRadius},0,0,1,${
          x + overallTopLeftRadius
        },${newY}
          Z
        `;
        return (
          <path d={combinedPath} fill={fill} stroke={fill} strokeOpacity={1} />
        );
      }

      const mainPath = `
        M${x + overallTopLeftRadius},${newY}
        L${x + width - overallTopRightRadius},${newY}
        A${overallTopRightRadius},${overallTopRightRadius},0,0,1,${x + width},${
        newY + overallTopRightRadius
      }
        L${x + width},${newY + mainBarHeight}
        L${x},${newY + mainBarHeight}
        L${x},${newY + overallTopLeftRadius}
        A${overallTopLeftRadius},${overallTopLeftRadius},0,0,1,${
        x + overallTopLeftRadius
      },${newY}
        Z
      `;
      const highlightPath = `
        M${x},${newY + mainBarHeight}
        L${x + width},${newY + mainBarHeight}
        L${x + width},${newY + absHeight - overallBottomRightRadius}
        A${overallBottomRightRadius},${overallBottomRightRadius},0,0,1,${
        x + width - overallBottomRightRadius
      },${newY + absHeight}
        L${x + overallBottomLeftRadius},${newY + absHeight}
        A${overallBottomLeftRadius},${overallBottomLeftRadius},0,0,1,${x},${
        newY + absHeight - overallBottomLeftRadius
      }
        L${x},${newY + mainBarHeight}
        Z
      `;

      return (
        <g>
          <path d={mainPath} fill={fill} opacity={0.6} />
          <path d={highlightPath} fill={fill} opacity={1} />
        </g>
      );
    };

    return (
      <Dialog
        open={participationModalOpen}
        onClose={() => setParticipationModalOpen(false)}
        maxWidth="lg"
        fullWidth
        className="participation-dialog"
      >
        <DialogTitle className="participation-modal-title">
          Event Participation Rate
          <IconButton
            onClick={() => setParticipationModalOpen(false)}
            size="small"
            className="close-button"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent className="participation-modal-content">
          <Box className="participation-legend">
            <Box className="legend-item">
              <Box className="legend-dot-wrapper registered-wrapper">
                <Box className="legend-dot registered-dot" />
              </Box>
              <Typography variant="caption" className="legend-text">
                Registered
              </Typography>
            </Box>
            <Box className="legend-item">
              <Box className="legend-dot-wrapper engaged-wrapper">
                <Box className="legend-dot engaged-dot" />
              </Box>
              <Typography variant="caption" className="legend-text">
                Engaged
              </Typography>
            </Box>
          </Box>
          <Box className="x-axis-label">
            <Typography variant="caption" className="x-axis-label-text">
              Events
            </Typography>
          </Box>

          <Box className="modal-chart-container">
            <Box className="modal-y-axis-container">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  syncId="participationSync"
                  data={participationData}
                  margin={{
                    top: Y_AXIS_CHART_TOP_OFFSET,
                    right: 0,
                    bottom: CHART_BOTTOM_MARGIN,
                    left: Y_AXIS_LABEL_HORIZONTAL_OFFSET,
                  }}
                >
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "#666" }}
                    domain={[0, 200]}
                    reversed={true}
                    tickCount={5}
                    label={{
                      value: "Number of Leads",
                      angle: -90,
                      position: "insideLeft",
                      style: {
                        textAnchor: "middle",
                        fontSize: "1rem",
                        fill: "#000",
                      },
                      offset: -5,
                    }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Box>

            <Box
              className="modal-main-chart-container"
              style={{ overflowX: needsScroll ? "auto" : "hidden" }}
            >
              <ResponsiveContainer
                minWidth={responsiveContainerMinWidth}
                width="100%"
                height="100%"
              >
                <ComposedChart
                  syncId="participationSync"
                  data={participationData}
                  margin={{
                    top: CHART_TOP_MARGIN_FOR_X_AXIS,
                    right: MAIN_CHART_RIGHT_MARGIN,
                    bottom: CHART_BOTTOM_MARGIN,
                    left: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e0e0e0"
                    strokeWidth={2}
                    horizontal={true}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="event"
                    axisLine={true}
                    tickLine={false}
                    tick={{ fontSize: "0.75rem", fill: "#666" }}
                    angle={-45}
                    textAnchor="start"
                    height={X_AXIS_CONFIG_HEIGHT}
                    interval={0}
                    orientation="top"
                    tickMargin={15}
                  />
                  <YAxis
                    yAxisId="internalScale"
                    hide
                    domain={[0, 200]}
                    reversed={true}
                    tickFormatter={() => ""}
                    axisLine={false}
                    tickLine={false}
                    width={0}
                  />

                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.95)",
                      border: "none",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                      fontSize: "12px",
                    }}
                    formatter={(value: number, name: string) => [
                      value,
                      name === "registered" ? "Registered" : "Engaged",
                    ]}
                    labelStyle={{ color: "#666", fontWeight: 600 }}
                  />

                  <Bar
                    yAxisId="internalScale"
                    dataKey="registered"
                    fill="#7086FD"
                    barSize={60}
                    radius={[0, 0, 0, 0]}
                    shape={<CustomBarShapeForParticipation />}
                  />

                  <Line
                    yAxisId="internalScale"
                    type="monotone"
                    dataKey="engaged"
                    stroke="#6FD195"
                    strokeWidth={3}
                    dot={{
                      fill: "#4ECDC4",
                      stroke: "#fff",
                      strokeWidth: 2,
                      r: 4,
                    }}
                    activeDot={{
                      r: 6,
                      stroke: "#4ECDC4",
                      strokeWidth: 2,
                      fill: "#6FD195",
                    }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    );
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

  const handleParticipationRateClick = (): void => {
    setParticipationModalOpen(true);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showDemographics) {
        setShowDemographics(false);
        setSelectedSegmentIndex(null);
        setDemographicData(null);
      }
    };

    if (showDemographics) {
      document.addEventListener("click", handleClickOutside);
    }
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [showDemographics]);

  const DemographicTooltip = () => {
    if (!showDemographics || !demographicData) return null;

    return (
      <Box className="demographic-tooltip-engagement">
        <Box className="demographic-item">
          <MaleIcon className="male-icon" />
          <Typography className="demographic-text">
            Male:{" "}
            <span className="demographic-value">{demographicData.male}</span>
          </Typography>
        </Box>
        <Box className="demographic-item">
          <FemaleIcon className="female-icon" />
          <Typography className="demographic-text">
            Female:{" "}
            <span className="demographic-value">{demographicData.female}</span>
          </Typography>
        </Box>
      </Box>
    );
  };

  if (loading) {
    return (
      <Box className="engagement-metrics-wrapper">
        <Card className="engagement-metrics-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="engagement-metrics-wrapper">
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

      <Card className="engagement-metrics-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={EngagementMetricsIcon}
                  alt="Engagement Icon"
                  className="engagement-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Engagement Metrics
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
            </Box>
          </Box>

          <Box className="engagement-body">
            <Box className="gauge-area">
              <Box className="gauge-container">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="35%"
                      startAngle={180}
                      endAngle={0}
                      innerRadius={98}
                      outerRadius={100}
                      cornerRadius={4}
                      paddingAngle={0}
                      dataKey="value"
                      strokeWidth={10}
                      onClick={handleSegmentClick}
                      isAnimationActive={false}
                      style={{ outline: "none" }}
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          className="engagement-pie-cell"
                          fill={entry.color}
                          stroke={entry.color}
                          opacity={
                            selectedSegmentIndex !== null &&
                            selectedSegmentIndex !== index
                              ? 0.3
                              : 1
                          }
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <DemographicTooltip />
                <Box className="gauge-center">
                  <Typography className="total-clients-label">
                    Number of Events
                  </Typography>
                  <Typography className="total-clients-value">
                    <CountUp
                      end={engagementData.numberOfEvents}
                      duration={1.5}
                    />
                  </Typography>
                </Box>
              </Box>

              <Box className="gauge-stats">
                <Box className="stat">
                  <Box className="stat-header">
                    <span className="marker registered" />
                    <Typography className="stat-label">Registered</Typography>
                  </Box>
                  <Typography className="stat-value">
                    {showPercentage ? (
                      `${Math.round(
                        (engagementData.registered /
                          engagementData.totalClients) *
                          100
                      )}%`
                    ) : (
                      <CountUp end={engagementData.registered} duration={1.5} />
                    )}
                  </Typography>
                </Box>
                <Box className="stat">
                  <Box className="stat-header">
                    <span className="marker participated" />
                    <Typography className="stat-label">Participated</Typography>
                  </Box>
                  <Typography className="stat-value">
                    {showPercentage ? (
                      `${Math.round(
                        (engagementData.participated /
                          engagementData.totalClients) *
                          100
                      )}%`
                    ) : (
                      <CountUp
                        end={engagementData.participated}
                        duration={1.5}
                      />
                    )}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box className="details-area">
              <Box className="total-clients-section">
                <Typography className="total-clients-label">
                  Total Clients
                </Typography>
                <Typography className="total-clients-value">
                  <CountUp end={engagementData.totalClients} duration={1.5} />
                </Typography>
              </Box>
              <Box className="penetration-section">
                <Typography className="penetration-label">
                  Penetration Rate
                </Typography>
                <Typography className="penetration-value">
                  <CountUp
                    end={engagementData.penetrationRate}
                    duration={1.5}
                  />
                  %
                </Typography>
              </Box>
              <Box className="participation-section">
                <Typography
                  className="participation-label"
                  onClick={handleParticipationRateClick}
                >
                  Participation Rate
                </Typography>
                <Typography className="participation-value">
                  <CountUp
                    end={engagementData.participationRate}
                    duration={1.5}
                  />
                  %
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
      <ParticipationModal />
    </Box>
  );
};

export default EngagementMetricsCard;
