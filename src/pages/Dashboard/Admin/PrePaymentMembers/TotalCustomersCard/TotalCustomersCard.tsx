import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import MessageIcon from "@mui/icons-material/Message";
import leadToSaleIcon from "../../../../../assets/media/gif/lead_to_sale_icon.gif";
import CountUp from "react-countup";
import * as API from "../../../../../constants/api";
import { apiGet, apiPost } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./TotalCustomersCard.scss";

type TotalLostCustomersCardProps = {
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
};

interface Stage {
  id?: number;
  name: string;
  value: number;
  color: string;
}

interface FunnelData {
  total: number;
  stages: Stage[];
}

interface StageResponse {
  id: number;
  name: string;
}

const TotalLostCustomersCard: React.FC<TotalLostCustomersCardProps> = ({
  refreshData,
  setRefreshData,
}) => {
  const navigate = useNavigate();
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [funnelData, setFunnelData] = useState<FunnelData>({
    total: 0,
    stages: [],
  });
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

  useEffect(() => {
    fetchFunnelData();
  }, []);

  useEffect(() => {
    if (refreshData) {
      fetchFunnelData();
      setRefreshData(false);
    }
  }, [refreshData]);

  const existingColors = new Set([
    "#00c853",
    "#2979ff",
    "#00bcd4",
    "#ffc107",
    "#f44336",
    "#4caf50",
    "#ff9800",
    "#9e9e9e",
  ]);

  const colorMap: Record<string, string> = {
    Awareness: "#00c853",
    Interest: "#2979ff",
    Consideration: "#00bcd4",
    Intent: "#ffc107",
    Evaluation: "#f44336",
    Sales: "#4caf50",
    Indent: "#ff9800",
  };

  const dynamicColorMap = new Map<string, string>();

  const getRandomDistinctColor = (): string => {
    const getHue = (hex: string): number => {
      const r = parseInt(hex.slice(1, 3), 16) / 255;
      const g = parseInt(hex.slice(3, 5), 16) / 255;
      const b = parseInt(hex.slice(5, 7), 16) / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const delta = max - min;

      if (delta === 0) return 0;
      if (max === r) return ((g - b) / delta) % 6;
      if (max === g) return (b - r) / delta + 2;
      return (r - g) / delta + 4;
    };

    let tries = 0;
    while (tries < 1000) {
      const color = `#${Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, "0")}`;
      const hue = getHue(color);
      const isSimilar = [...existingColors].some((c) => {
        const h = getHue(c);
        return Math.abs(hue - h) < 0.5;
      });
      if (!isSimilar && !existingColors.has(color)) {
        existingColors.add(color);
        return color;
      }
      tries++;
    }

    return "#000000";
  };

  const getStageColor = (stageName: string): string => {
    if (colorMap[stageName]) {
      return colorMap[stageName];
    }

    if (dynamicColorMap.has(stageName)) {
      return dynamicColorMap.get(stageName)!;
    }

    const newColor = getRandomDistinctColor();
    dynamicColorMap.set(stageName, newColor);
    return newColor;
  };

  const fetchFunnelData = (): void => {
    setLoading(true);

    apiGet(API.GET_FUNNEL_STAGES)
      .then((stagesResponse) => {
        const statusCode: number = stagesResponse?.status?.code;
        const message: string = stagesResponse?.status?.message;

        if (statusCode === 1000 && stagesResponse?.data?.stages) {
          const stages: StageResponse[] = stagesResponse.data.stages.filter(
            (stage: { isActive: any; }) => stage.isActive
          );

          apiPost(API.GET_LEADS, {
            page: 1,
            pageSize: 1,
          })
            .then((leadsResponse) => {
              const leadsStatusCode: number = leadsResponse?.status?.code;
              const leadsMessage: string = leadsResponse?.status?.message;

              if (leadsStatusCode === 1000) {
                const { total, stageCounts } = leadsResponse.data;

                const mappedStages: Stage[] = stages.map((stage) => {
                  return {
                    name: stage.name,
                    value: stageCounts[stage.id] || 0,
                    color: getStageColor(stage.name),
                  };
                });

                setFunnelData({
                  total: total || 0,
                  stages: mappedStages,
                });
              } else {
                const mappedStages: Stage[] = stages.map((stage) => {
                  return {
                    name: stage.name,
                    value: 0,
                    color: getStageColor(stage.name),
                  };
                });

                setFunnelData({
                  total: 0,
                  stages: mappedStages,
                });

                if (leadsMessage) {
                  showAlert(leadsMessage, "error");
                }
              }
              setLoading(false);
            })
            .catch(() => {
              setLoading(false);
              showAlert(
                "Error occurred while fetching leads data. Please try again.",
                "error"
              );
            });
        } else {
          setLoading(false);
          if (message) {
            showAlert(message, "error");
          }
        }
      })
      .catch(() => {
        setLoading(false);
        showAlert(
          "Error occurred while fetching funnel stages. Please try again.",
          "error"
        );
      });
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>): void => {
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
    showAlert("Message dialog would open here", "info");
  };

  const handleSettingsNav = () => {
    handleMenuClose();
    navigate("/dashboard/admin-dashboard/admin-settings", {
      state: { highlightFunnel: true },
    });
  };

  if (loading) {
    return (
      <Box className="lost-customers-wrapper">
        <Card className="lost-customers-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="lost-customers-wrapper">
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

      <Card className="lost-customers-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="title-container">
              <Box className="icon-container">
                <img
                  src={leadToSaleIcon}
                  alt="lead to sale"
                  className="title-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="card-title">
                Lead to Sale Journey
              </Typography>
            </Box>

            <Box className="controls-container">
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
                <MenuItem onClick={handleSettingsNav}>Settings</MenuItem>
              </Menu>
            </Box>
          </Box>

          <Typography variant="h4" className="total-value">
            <CountUp end={funnelData.total} duration={1.5} />
          </Typography>

          <Box className="journey-progress">
            {funnelData.stages.map((stage, index) => {
              if (stage.value === 0) return null;

              const percentValue: number =
                funnelData.total > 0
                  ? Number(((stage.value / funnelData.total) * 100).toFixed(0))
                  : 0;

              return (
                <Tooltip
                  key={index}
                  title={`${stage.name}: ${
                    showPercentage ? `${percentValue}%` : stage.value
                  }`}
                  arrow
                >
                  <Box
                    className="progress-bar-segment"
                    sx={{
                      backgroundColor: stage.color,
                      flex: stage.value,
                      minWidth: "0.625rem",
                    }}
                  />
                </Tooltip>
              );
            })}
          </Box>

          <Box className="journey-details">
            {funnelData.stages.map((stage, index) => {
              const percentValue: number =
                funnelData.total > 0
                  ? Number(((stage.value / funnelData.total) * 100).toFixed(0))
                  : 0;
              const valueToShow: string | number = showPercentage
                ? `${percentValue}%`
                : stage.value;

              return (
                <Box key={index} className="stage-item">
                  <Box
                    className="stage-indicator"
                    sx={{ backgroundColor: stage.color }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    className="stage-text"
                  >
                    {valueToShow} {stage.name}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TotalLostCustomersCard;
