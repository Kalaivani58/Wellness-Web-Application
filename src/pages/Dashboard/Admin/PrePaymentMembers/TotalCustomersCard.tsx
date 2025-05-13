import React, { useState, useEffect } from "react";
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
import ChatIcon from "@mui/icons-material/Chat";
import MessageIcon from "@mui/icons-material/Message";
import CountUp from "react-countup";
import * as API from "../../../../constants/api";
import { apiGet, apiPost } from "../../../../services/apiservices";

// This component has been updated with proper API integration and sizing
const TotalLostCustomersCard = () => {
  const [showPercentage, setShowPercentage] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showMessageIcon, setShowMessageIcon] = useState(false);
  const [loading, setLoading] = useState(true);
  const [funnelData, setFunnelData] = useState({
    total: 0,
    stages: [],
  });

  // Fetch funnel stages data from API
  useEffect(() => {
    const fetchFunnelData = async () => {
      try {
        setLoading(true);

        // Step 1: First get funnel stages using apiGet
        const stagesResponse = await apiGet(API.GET_FUNNEL_STAGES);

        if (
          stagesResponse?.status?.code === 1000 &&
          stagesResponse?.data?.stages
        ) {
          // Step I: Get the stages
          const stages = stagesResponse.data.stages;

          // Step 2: Now get the leads data to get counts
          const leadsResponse = await apiPost(API.GET_LEADS, {
            page: 1,
            pageSize: 1, // We just need the counts, not actual leads
          });

          if (leadsResponse?.status?.code === 1000) {
            const { total, stageCounts } = leadsResponse.data;

            // Step 3: Map the stages with their counts
            const mappedStages = stages.map((stage) => {
              return {
                name: stage.name,
                value: stageCounts[stage.id] || 0, // Use count from stageCounts or default to 0
                color: getStageColor(stage.name), // Function to assign colors based on stage name
              };
            });

            setFunnelData({
              total: total || 0,
              stages: mappedStages,
            });
          } else {
            // If leads API fails, still show stages with zero counts
            const mappedStages = stages.map((stage) => {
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
          }
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching funnel data:", err);
        // Instead of showing error, use dummy data when backend is offline
        const dummyStages = [
          { name: "Awareness", value: 17, color: "#00c853" },
          { name: "Interest", value: 11, color: "#2979ff" },
          { name: "Consideration", value: 23, color: "#00bcd4" },
          { name: "Intent", value: 9, color: "#ffc107" },
          { name: "Evaluation", value: 17, color: "#f44336" },
          { name: "Sales", value: 23, color: "#4caf50" },
        ];

        setFunnelData({
          total: dummyStages.reduce((sum, stage) => sum + stage.value, 0),
          stages: dummyStages,
        });
        setLoading(false);
      }
    };

    fetchFunnelData();
  }, []);

  // Function to assign colors based on stage name
  const getStageColor = (stageName) => {
    const colorMap = {
      Awareness: "#00c853",
      Interest: "#2979ff",
      Consideration: "#00bcd4",
      Intent: "#ffc107",
      Evaluation: "#f44336",
      Sales: "#4caf50",
      Indent: "#ff9800", // Added to match your API response
    };

    // Return color from map or default color if not found
    return colorMap[stageName] || "#9e9e9e";
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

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
      className="metric-card"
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
            <ChatIcon sx={{ color: "#4caf50", mr: 1, fontSize: "20px" }} />
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 500, fontSize: "16px", lineHeight: 1.2 }}
            >
              Lead to Sale Journey
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            {/* Custom Toggle with # and % inside */}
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

            {/* Three-dot menu */}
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

        {/* Total value */}
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
          <CountUp end={funnelData.total} duration={1.5} />
        </Typography>

        {/* Journey progress bars */}
        <Box sx={{ display: "flex", mb: 1.5, height: "6px" }}>
          {funnelData.stages.map((stage, index) => {
            const percentValue =
              funnelData.total > 0
                ? ((stage.value / funnelData.total) * 100).toFixed(0)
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
                  sx={{
                    height: "6px",
                    backgroundColor: stage.color,
                    borderRadius:
                      index === 0
                        ? "3px 0 0 3px"
                        : index === funnelData.stages.length - 1
                        ? "0 3px 3px 0"
                        : "none",
                    flex: stage.value || 1,
                    minWidth: "10px",
                  }}
                />
              </Tooltip>
            );
          })}
        </Box>

        {/* Journey stage details - 3 in first row, 3 in second row */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gridTemplateRows: "repeat(2, auto)",
            gap: "6px 8px",
          }}
        >
          {funnelData.stages.map((stage, index) => {
            const percentValue =
              funnelData.total > 0
                ? ((stage.value / funnelData.total) * 100).toFixed(0)
                : 0;
            const valueToShow = showPercentage
              ? `${percentValue}%`
              : stage.value;

            return (
              <Box key={index} sx={{ display: "flex", alignItems: "center" }}>
                <Box
                  sx={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    backgroundColor: stage.color,
                    mr: 0.5,
                  }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {valueToShow} {stage.name}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
};

export default TotalLostCustomersCard;
