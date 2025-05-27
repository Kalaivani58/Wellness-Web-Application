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
import totalLostCustomerIcon from "../../../../../assets/media/gif/total_lost_customer_icon.gif";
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
} from "recharts";
import "./LostCustomerCard.scss";

type LostCustomerCardProps = {
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
};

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

const formatDayRange = (raw: string | number): string => {
  const key = String(raw).replace(" Days", "");
  switch (key) {
    case "30":
      return "0-30";
    case "60":
      return "31-60";
    case "90":
      return "61-90";
    case ">90":
      return ">90";
    default:
      return key;
  }
};

const LostCustomerCard: React.FC<LostCustomerCardProps> = ({
  refreshData,
  setRefreshData,
}) => {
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

  useEffect(() => {
    if (refreshData) {
      fetchLostData();
      setRefreshData(false);
    }
  }, [refreshData]);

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
      const rangeLabel = formatDayRange(label!);
      const value = showPercentage
        ? `${payload[0].payload.percentValue}%`
        : payload[0].value;
      return (
        <div className="custom-tooltip">
          <Typography className="label" component="p">
            Day Range: {rangeLabel}
          </Typography>
          <Typography className="value-label" component="p">
            Total Lost Leads: {value}
          </Typography>
        </div>
      );
    }
    return null;
  };

  const data = prepareChartData();

  const [yMax, yTicks] = React.useMemo(() => {
    // pick the right value field
    const vals = data.map((d) => (showPercentage ? d.percentValue : d.value));
    const rawMax = Math.max(0, ...vals);
    const maxBound = showPercentage ? 100 : Math.max(rawMax, 100);
    const step = 20;
    const count = Math.ceil(maxBound / step);
    return [
      maxBound,
      Array.from({ length: count + 1 }, (_, i) => i * step),
    ] as const;
  }, [data, showPercentage]);

  if (loading) {
    return (
      <Box className="lost-customer-wrapper">
        <Card className="lost-customer-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="lost-customer-wrapper">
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

      <Card className="lost-customer-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="title-container">
              <Box className="title-icon-wrapper">
                <img
                  src={totalLostCustomerIcon}
                  alt="Total Lost Customer"
                  className="title-icon"
                ></img>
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
                  margin={{ top: 20, right: 5, left: 10, bottom: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    horizontal={true}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={true}
                    tickLine={false}
                    tick={{ fontSize: 10 }}
                    dy={5}
                    tickFormatter={(value) => {
                      return value.replace(" Days", "");
                    }}
                    label={{
                      value: "Days",
                      position: "insideBottom",
                      offset: 4,
                      style: { fontSize: 10, textAnchor: "middle" },
                      dy: 15,
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10 }}
                    interval={0}
                    domain={[0, yMax]}
                    ticks={yTicks}
                    label={{
                      value: showPercentage ? "No. of Leads" : "No. of Leads",
                      angle: -90,
                      position: "insideLeft",
                      style: { fontSize: 10, textAnchor: "middle" },
                      dx: -10,
                      offset: 15,
                    }}
                    width={45}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: "rgba(0, 0, 0, 0.05)" }}
                  />

                  <Bar
                    dataKey={showPercentage ? "percentValue" : "value"}
                    fill="#00B109"
                    radius={[4, 4, 0, 0]}
                    animationDuration={300}
                    fillOpacity={1}
                    isAnimationActive={true}
                    name="Customers"
                    label={{
                      position: "top",
                      content: (props: any) => {
                        const { x, y, width, value } = props;
                        return (
                          <text
                            x={x + width / 2}
                            y={Math.max(y - 10, 15)}
                            fill="#666"
                            textAnchor="middle"
                            fontSize={9}
                          >
                            {showPercentage ? `${value}%` : value}
                          </text>
                        );
                      },
                    }}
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
                  <Typography
                    variant="h6"
                    className="metric-value ageing-value"
                  >
                    {lostData.averageAgeing}
                  </Typography>
                </Box>
                <Box className="metric-item">
                  <Typography variant="body2" className="metric-label">
                    Revenue Lost Total
                  </Typography>
                  <Typography
                    variant="h6"
                    className="metric-value revenue-value"
                  >
                    ₹{lostData.totalRevenueLost.toLocaleString()}
                  </Typography>
                </Box>
              </CardContent>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LostCustomerCard;
