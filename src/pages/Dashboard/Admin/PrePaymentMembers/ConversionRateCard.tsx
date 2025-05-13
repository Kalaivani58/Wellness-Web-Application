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
import FilterListIcon from "@mui/icons-material/FilterList";
import CountUp from "react-countup";
import { Line } from "recharts";
import {
  LineChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip as RechartsTooltip,
  Area,
} from "recharts";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";

const ConversionRateCard = () => {
  // States
  const [showPercentage, setShowPercentage] = useState(false); // false for numbers, true for percentage
  const [anchorEl, setAnchorEl] = useState(null);
  const [showMessageIcon, setShowMessageIcon] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [conversionData, setConversionData] = useState({
    totalTarget: 200000,
    achieved: 150000,
    dailyTarget: 6666,
    percentage: 75,
    dailyData: [],
  });

  useEffect(() => {
    const fetchConversionData = async () => {
      try {
        setLoading(true);
        const response = await apiGet(API.GET_CONVERSION_RATE_API);

        if (response && response.data) {
          setConversionData(response.data);
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching conversion rate data:", err);
        // Use dummy data when backend is offline
        setConversionData({
          totalTarget: 200000,
          achieved: 128000,
          dailyTarget: 6666,
          percentage: 64.0,
          dailyData: [
            { date: "2025-05-01", achieved: 7049, target: 6666 },
            { date: "2025-05-02", achieved: 5390, target: 6666 },
            { date: "2025-05-03", achieved: 6638, target: 6666 },
            { date: "2025-05-04", achieved: 5904, target: 6666 },
            { date: "2025-05-05", achieved: 6285, target: 6666 },
            { date: "2025-05-06", achieved: 5463, target: 6666 },
            { date: "2025-05-07", achieved: 6379, target: 6666 },
            { date: "2025-05-08", achieved: 8217, target: 6666 },
            { date: "2025-05-09", achieved: 7386, target: 6666 },
          ],
        });
        setLoading(false);
      }
    };

    fetchConversionData();
  }, []);

  // Format chart data for Recharts
  const chartData = conversionData.dailyData.map((item) => ({
    day: new Date(item.date).getDate().toString(),
    value: showPercentage
      ? Math.round((item.achieved / item.target) * 100)
      : item.achieved,
  }));

  // Menu handlers
  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Toggle display mode
  const handleToggleChange = (event, newValue) => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const handleMessageClick = () => {
    // Implement your message dialog logic here
    console.log("Message icon clicked");
    alert("Message dialog would open here");
  };

  // Format daily target for label
  const formattedDailyTarget = conversionData.dailyTarget
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  // Display loading state
  if (loading) {
    return (
      <Card
        sx={{
          width: "365px",
          height: "210px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(46, 173, 132, 0.2)",
        }}
      >
        <CircularProgress size={40} />
      </Card>
    );
  }

  return (
    <Card
      sx={{
        position: "relative",
        borderRadius: "8px",
        boxShadow:
          "0 4px 8px rgba(46, 173, 132, 0.4), 0 2px 4px rgba(0, 0, 0, 0.15)",
        overflow: "hidden",
        width: "365px",
        height: "210px",
      }}
    >
      {/* Blue line with message icon on hover */}
      <Box
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "4px",
          height: "40px",
          backgroundColor: "#2979ff",
          borderTopLeftRadius: "8px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onClick={handleMessageClick}
      >
        {showMessageIcon && (
          <MessageIcon
            sx={{
              position: "absolute",
              color: "#fff",
              fontSize: "16px",
              backgroundColor: "#2979ff",
              borderRadius: "50%",
              padding: "4px",
              left: "20px",
            }}
          />
        )}
      </Box>

      <CardContent sx={{ padding: "12px", height: "100%" }}>
        {/* Header with title and controls */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <FilterListIcon
              sx={{ color: "#4caf50", mr: 1, fontSize: "20px" }}
            />
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 500, fontSize: "16px", lineHeight: 1.2 }}
            >
              Conversion Rate
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={showPercentage ? "%" : "#"}
              onChange={handleToggleChange}
              sx={{
                mr: 1,
                height: "19px",
                borderRadius: "12px",
                backgroundColor: "#f1f3f5",
                padding: "2px",
                "& .MuiToggleButtonGroup-grouped": {
                  border: "none",
                  "&:not(:first-of-type)": {
                    marginLeft: "2px",
                  },
                },
                "& .MuiToggleButton-root": {
                  fontSize: "0.7rem",
                  minWidth: "28px",
                  height: "20px",
                  borderRadius: "10px",
                  padding: "0 8px",
                  color: "#555",
                  backgroundColor: "transparent",
                },
                "& .MuiToggleButton-root.Mui-selected": {
                  backgroundColor: "#2979ff",
                  color: "#fff",
                  fontWeight: "600",
                },
              }}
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
              sx={{ padding: "4px" }}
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

        {/* Metrics display */}
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: 12 }}
            >
              Achieved
            </Typography>
            <Typography
              variant="h6"
              component="div"
              sx={{
                fontWeight: "bold",
                color: "#4caf50",
                fontSize: 16,
              }}
            >
              {showPercentage ? (
                `${conversionData.percentage}%`
              ) : (
                <CountUp
                  end={conversionData.achieved}
                  duration={1.5}
                  separator=","
                />
              )}
            </Typography>
          </Box>

          <Box sx={{ textAlign: "right" }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: 12 }}
            >
              Total Target
            </Typography>
            <Typography
              variant="h6"
              component="div"
              sx={{ fontWeight: "bold", fontSize: 16 }}
            >
              <CountUp
                end={conversionData.totalTarget}
                duration={1.5}
                separator=","
              />
            </Typography>
          </Box>
        </Box>

        {/* Chart */}
        <Box sx={{ height: 90, mt: 1, position: "relative" }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 30, left: -20, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2979ff" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#2979ff" stopOpacity={0} />
                </linearGradient>
              </defs>

              <XAxis dataKey="day" hide />
              <YAxis hide domain={["dataMin - 10", "dataMax + 10"]} />

              <RechartsTooltip
                formatter={(value) => [
                  showPercentage ? `${value}%` : value.toLocaleString(),
                  showPercentage ? "Achieved %" : "Achieved",
                ]}
                labelFormatter={(label) => `Day ${label}`}
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.8)",
                  border: "none",
                  borderRadius: 4,
                  boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                  fontSize: "12px",
                }}
              />

              {/* Gradient Area below line */}
              <Area
                type="monotone"
                dataKey="value"
                stroke={false}
                fill="url(#colorBlue)"
              />

              {/* Reference line for daily target */}
              <ReferenceLine
                y={showPercentage ? 100 : conversionData.dailyTarget}
                stroke="#f44336"
                strokeDasharray="3 3"
                label={({ viewBox }) => {
                  const { x, y, width } = viewBox;
                  return (
                    <text
                      x={x + width}
                      y={y - 5}
                      fill="#f44336"
                      fontSize="10"
                      textAnchor="end"
                    >
                      {showPercentage
                        ? "100%"
                        : `DailyTarget: ${formattedDailyTarget}`}
                    </text>
                  );
                }}
              />

              <Line
                type="monotone"
                dataKey="value"
                stroke="#2979ff"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "#2979ff" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ConversionRateCard;
