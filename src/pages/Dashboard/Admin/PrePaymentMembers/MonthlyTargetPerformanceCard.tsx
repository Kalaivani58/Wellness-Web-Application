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
  Settings as SettingsIcon,
  Message as MessageIcon,
} from "@mui/icons-material";
import GpsFixed from "@mui/icons-material/GpsFixed";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import CountUp from "react-countup";
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import moment from "moment";

const MonthlyTargetPerformanceCard = ({ onSettingsClick = () => {} }) => {
  // State variables
  const [showPercentage, setShowPercentage] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showMessageIcon, setShowMessageIcon] = useState(false);
  const [loading, setLoading] = useState(true);
  const [performanceData, setPerformanceData] = useState({
    total_target: 0,
    achieved: 0,
    balancePercent: 0,
    deadline: "",
    segments: {},
    segmentsPercentage: {},
  });

  // Chart data preparation
  const getChartData = () => {
    if (!performanceData.segments) return [];

    return Object.entries(
      showPercentage
        ? performanceData.segmentsPercentage
        : performanceData.segments
    ).map(([name, value]) => ({
      name,
      value: Number(value),
      color: getColorForSegment(name),
    }));
  };

  // Get color based on segment name
  const getColorForSegment = (segmentName) => {
    const colorMap = {
      "3 Months Plan": "#6470f3", // Blue shade
      "6 Months Plan": "#4caf91", // Green shade
      "12 Months Plan": "#ffc658", // Yellow/Orange shade
      Miscellaneous: "#82caed", // Light blue shade
    };

    return colorMap[segmentName] || "#9e9e9e"; // Default gray
  };

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Calculate days left until deadline
  const calculateDaysLeft = (deadlineDate) => {
    const today = moment();
    const deadline = moment(deadlineDate);
    const daysLeft = deadline.diff(today, "days");

    if (daysLeft <= 0) return "Overdue";
    if (daysLeft === 1) return "1 day left";
    return `${daysLeft} days left`;
  };

  // Fetch data from API
  useEffect(() => {
    const fetchPerformanceData = async () => {
      try {
        setLoading(true);
        const response = await apiGet(API.GET_MONTHLY_TARGET_PERFORMANCE);

        if (response && response.data) {
          setPerformanceData(response.data);
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching monthly target performance:", err);
        // Fallback to dummy data if API fails
        setPerformanceData({
          total_target: 200000,
          achieved: 128000,
          balancePercent: 36.0,
          deadline: "2025-05-31",
          segments: {
            "3 Months Plan": 60000,
            "6 Months Plan": 40000,
            "12 Months Plan": 20000,
            Miscellaneous: 8000,
          },
          segmentsPercentage: {
            "3 Months Plan": 30.0,
            "6 Months Plan": 20.0,
            "12 Months Plan": 10.0,
            Miscellaneous: 4.0,
          },
        });
        setLoading(false);
      }
    };

    fetchPerformanceData();
  }, []);

  // Toggle handlers
  const handleToggleChange = (event, newValue) => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  // Menu handlers
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSettingsClick = () => {
    onSettingsClick();
    handleMenuClose();
  };

  const handleMessageClick = () => {
    // Implement your message dialog logic here
    console.log("Message icon clicked");
    alert("Message dialog would open here");
  };

  // Custom tooltip for the pie chart
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Box
          sx={{
            backgroundColor: "white",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
            minWidth: "120px",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", mb: 0.5 }}>
            <Box
              sx={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: data.color,
                mr: 1,
              }}
            />
            <Typography variant="caption" sx={{ fontWeight: "bold" }}>
              {data.name}
            </Typography>
          </Box>
          <Typography variant="body2" fontWeight="500">
            {showPercentage ? `${data.value}%` : formatCurrency(data.value)}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  // Display loading state
  if (loading) {
    return (
      <Card
        sx={{
          width: "365px",
          height: "360px",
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
          "0 4px 8px rgba(49, 226, 170, 0.4), 0 2px 4px rgba(0, 0, 0, 0.15)",
        overflow: "hidden",
        width: "350px",
        height: "360px",
      }}
      className="chart-card target-chart"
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
            <Box
              sx={{
                display: "inline-flex",
                backgroundColor: "#f8f8f8",
                borderRadius: "50%",
                p: 0.8,
                mr: 1,
              }}
            >
              <GpsFixed sx={{ fontSize: 18, color: "#dc362e" }} />
            </Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 500, fontSize: "16px", lineHeight: 1.2 }}
            >
              Monthly Target Performance
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            {/* Custom Toggle with # and % inside - matching first card style */}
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
                  minWidth: "30px", // changed width here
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

            {/* Three-dot menu */}
            <IconButton
              size="small"
              onClick={handleMenuOpen}
              sx={{ padding: "4px" }}
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleSettingsClick}>
                <SettingsIcon fontSize="small" sx={{ mr: 1 }} />
                <Typography variant="body2">Settings</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: "1rem" }}
            >
              Total Target
            </Typography>
            <Typography
              variant="h6"
              sx={{ fontWeight: "bold", fontSize: "1.5rem" }}
            >
              <CountUp
                end={performanceData.total_target}
                duration={1.5}
                separator=","
                prefix=""
              />
            </Typography>
          </Box>
          <Box sx={{ textAlign: "left" }}>
            <Typography
              variant="body2"
              sx={{ color: "error.main", fontSize: "1rem" }}
            >
              Deadline: {calculateDaysLeft(performanceData.deadline)}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: "1rem" }}
            >
              Balance: {performanceData.balancePercent}%
            </Typography>
          </Box>
        </Box>

        <Box sx={{ position: "relative", height: 240, width: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={getChartData()}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={115}
                paddingAngle={2}
              >
                {getChartData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip
                content={<CustomTooltip />}
                wrapperStyle={{ zIndex: 1000 }}
                cursor={{ fill: "transparent" }}
              />
            </PieChart>
          </ResponsiveContainer>

          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center",
              backgroundColor: "white",
              borderRadius: "50%",
              width: 110,
              height: 110,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              boxShadow: "0 0 10px rgba(0,0,0,0.15)",
            }}
          >
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: "0.75rem" }}
            >
              Achieved
            </Typography>
            <Typography
              sx={{
                color: "success.main",
                fontWeight: "bold",
                fontSize: "1.1rem",
              }}
            >
              {showPercentage
                ? `${(
                    (performanceData.achieved / performanceData.total_target) *
                    100
                  ).toFixed(0)}%`
                : formatCurrency(performanceData.achieved)}
            </Typography>
          </Box>

          {/* Legend below the chart */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "6px 8px",
              mt: 2,
              px: 1,
              justifyContent: "center",
              justifyItems: "center", // Aligns each grid item to the center
            }}
          >
            {getChartData().map((item, index) => (
              <Box key={index} sx={{ display: "flex", alignItems: "center" }}>
                <Box
                  sx={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: item.color,
                    mr: 0.5,
                  }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontSize: "12px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {showPercentage
                    ? `${item.value}%`
                    : formatCurrency(item.value)}{" "}
                  {item.name}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default MonthlyTargetPerformanceCard;
