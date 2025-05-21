import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import MessageIcon from "@mui/icons-material/Message";
import PersonOffIcon from "@mui/icons-material/PersonOff";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import "./LostCustomerCard.scss";

interface LostData {
  totalLost: number;
  averageAgeing: number;
  totalRevenueLost: number;
  timeBuckets: {
    "30": number;
    "60": number;
    "90": number;
    ">90": number;
  };
}

interface ApiResponse {
  data: LostData;
  status: {
    code: number;
    message: string;
  };
}

const LostCustomerCard: React.FC = () => {
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTimeBucket, setSelectedTimeBucket] = useState<string | null>(
    null
  );
  const [lostData, setLostData] = useState<LostData>({
    totalLost: 0,
    averageAgeing: 0,
    totalRevenueLost: 0,
    timeBuckets: {
      "30": 0,
      "60": 0,
      "90": 0,
      ">90": 0,
    },
  });
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "info" | "success" | "warning"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "info" | "success" | "warning"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  useEffect(() => {
    fetchLostData();
  }, []);

  const fetchLostData = () => {
    setLoading(true);

    apiGet(API.LOST_LEADS_SUMMARY)
      .then((response: ApiResponse) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          setLostData(response?.data);
        } else {
          showAlert(message || "Failed to fetch data", "error");
        }
        setLoading(false);
      })
      .catch(() => {
        showAlert(
          "Error fetching lost customer data. Please try again.",
          "error"
        );
        setLoading(false);
      });
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleToggleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ) => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMessageClick = () => {
    showAlert("Message functionality is not implemented yet", "info");
  };

  const handleBarClick = (data: any, index: number) => {
    const buckets = ["30", "60", "90", ">90"];
    const bucket = buckets[index];
    setSelectedTimeBucket(bucket === selectedTimeBucket ? null : bucket);
  };

  const prepareChartData = () => {
    const buckets = ["30", "60", "90", ">90"];
    return buckets.map((bucket) => {
      const count =
        lostData.timeBuckets[bucket as keyof typeof lostData.timeBuckets];
      const percentValue =
        lostData.totalLost > 0
          ? Math.round((count / lostData.totalLost) * 100)
          : 0;

      return {
        name: bucket === ">90" ? bucket : `${bucket} Days`,
        value: count,
        percentValue: percentValue,
        isSelected: selectedTimeBucket === bucket,
      };
    });
  };

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: any[];
    label?: string | number;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{`${label}: ${
            showPercentage
              ? `${payload[0].payload.percentValue}%`
              : payload[0].value
          }`}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Card className="lost-customer-card loading">
        <CircularProgress size={40} />
      </Card>
    );
  }

  return (
    <Card className="lost-customer-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />

      <Box
        className="message-indicator"
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        onClick={handleMessageClick}
      >
        {showMessageIcon && <MessageIcon className="message-icon" />}
      </Box>

      <CardContent className="card-content">
        <Box className="card-header">
          <Box className="title-container">
            <Box className="title-icon-wrapper">
              <PersonOffIcon className="title-icon" />
            </Box>
            <Typography variant="subtitle1" className="card-title">
              Total Lost Customer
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

        <Box className="main-metrics">
          <Typography variant="body2" className="total-label">
            Total Lost :
            <span className="total-value">{lostData.totalLost}</span>
          </Typography>
        </Box>

        <Box className="data-visualization">
          <Box className="recharts-graph-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={prepareChartData()}
                barSize={24}
                onClick={handleBarClick}
                margin={{ top: 5, right: 5, left: 5, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                  dy={5}
                  label={{
                    value: "Days",
                    position: "insideBottom",
                    offset: 10,
                    style: { fontSize: 10, textAnchor: "middle" },
                    dy: 8,
                  }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                  ticks={[0, 20, 40, 60]}
                  label={{
                    value: "No. of Leads",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontSize: 10, textAnchor: "middle" },
                    dx: -5,
                  }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "rgba(0, 0, 0, 0.05)" }}
                />
                <Bar
                  dataKey={showPercentage ? "percentValue" : "value"}
                  fill="#39e75f"
                  radius={[4, 4, 0, 0]}
                  animationDuration={300}
                  fillOpacity={1}
                  isAnimationActive={true}
                  name="Customers"
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>

          <Box className="metrics-card">
            <CardContent className="metrics-content">
              <Box className="metric-item">
                <Typography variant="body2" className="metric-label">
                  Average Ageing
                </Typography>
                <Typography variant="h6" className="metric-value ageing-value">
                  {lostData.averageAgeing}
                </Typography>
              </Box>
              <Box className="metric-item">
                <Typography variant="body2" className="metric-label">
                  Revenue Lost Total
                </Typography>
                <Typography variant="h6" className="metric-value revenue-value">
                  ₹{lostData.totalRevenueLost.toLocaleString()}
                </Typography>
              </Box>
            </CardContent>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LostCustomerCard;
