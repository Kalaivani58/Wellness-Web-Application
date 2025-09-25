import React, { useState, useEffect, useRef, useCallback } from "react";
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
import CountUp from "react-countup";
import * as d3 from "d3";
import AttendanceDistributionIcon from "../../../../../assets/media/gif/attendance_distribution_icon.gif";
import * as API from "../../../../../constants/api";
import { apiGet } from "../../../../../services/ApiServices";
import MaleIcon from "@mui/icons-material/Male";
import FemaleIcon from "@mui/icons-material/Female";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./AttendanceDistributionCard.scss";

type AttendanceDistributionCardProps = {
  refreshData: boolean;
  setRefreshData: (value: boolean) => void;
  branchId: number | null;
};

interface DemographicBreakdown {
  male: number;
  female: number;
}

interface AttendanceData {
  totalClients: number;
  attendance: number;
  regular: DemographicBreakdown;
  occasional: DemographicBreakdown;
  irregular: DemographicBreakdown;
}

const getInitialData = (): AttendanceData => ({
  totalClients: 0,
  attendance: 0,
  regular: { male: 0, female: 0 },
  occasional: { male: 0, female: 0 },
  irregular: { male: 0, female: 0 },
});

type D3RadialChartProps = {
  attendanceData: AttendanceData;
  showPercentage: boolean;
  onSegmentClick: (segmentName: string) => void;
  selectedSegmentIndex: number | null;
  setSelectedSegmentIndex: (index: number | null) => void;
  setSelectedSegment: (name: string | null) => void;
  setShowDemographics: (show: boolean) => void;
};

const D3RadialChart: React.FC<D3RadialChartProps> = ({
  attendanceData,
  showPercentage,
  onSegmentClick,
  selectedSegmentIndex,
  setSelectedSegmentIndex,
  setSelectedSegment,
  setShowDemographics,
}) => {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!attendanceData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 230;
    const height = 140;
    const chartCenterX = 75;
    const chartCenterY = height / 2;

    const regularTotal =
      attendanceData.regular.male + attendanceData.regular.female;
    const occasionalTotal =
      attendanceData.occasional.male + attendanceData.occasional.female;
    const irregularTotal =
      attendanceData.irregular.male + attendanceData.irregular.female;
    const totalForPercentage =
      regularTotal + occasionalTotal + irregularTotal || 1;

    const data = [
      {
        name: "Regular",
        value: regularTotal,
        color: "#6FD195",
        innerRadius: 60,
        outerRadius: 70,
      },
      {
        name: "Occasional",
        value: occasionalTotal,
        color: "#FFAE4C",
        innerRadius: 48,
        outerRadius: 58,
      },
      {
        name: "Irregular",
        value: irregularTotal,
        color: "#FF5A5F",
        innerRadius: 36,
        outerRadius: 46,
      },
    ].map((d) => ({
      ...d,
      percentage: (d.value / totalForPercentage) * 100,
    }));
    const container = svg
      .append("g")
      .attr("transform", `translate(${chartCenterX}, ${chartCenterY})`);
    const gapAngle = 0.15;
    data.forEach((d, index) => {
      const isSelected = selectedSegmentIndex === index;
      const isOtherSelected = selectedSegmentIndex !== null && !isSelected;

      const backgroundArc = d3
        .arc()
        .innerRadius(d.innerRadius)
        .outerRadius(d.outerRadius)
        .startAngle(0)
        .endAngle(2 * Math.PI);

      container
        .append("path")
        .attr("d", backgroundArc())
        .attr("fill", "#e9ecef")
        .attr("opacity", 0.7);

      if (d.percentage > 0) {
        const startAngle = -Math.PI / 2;
        const availableAngle = 2 * Math.PI - gapAngle;
        const arcAngle = (d.percentage / 100) * availableAngle;
        const endAngle = startAngle + arcAngle;
        const rInner = d.innerRadius;
        const rOuter = d.outerRadius;

        const startAngleRad = startAngle;
        const endAngleRad = endAngle;
        const p_os = {
          x: rOuter * Math.cos(startAngleRad),
          y: rOuter * Math.sin(startAngleRad),
        };
        const p_is = {
          x: rInner * Math.cos(startAngleRad),
          y: rInner * Math.sin(startAngleRad),
        };
        const p_oe = {
          x: rOuter * Math.cos(endAngleRad),
          y: rOuter * Math.sin(endAngleRad),
        };
        const p_ie = {
          x: rInner * Math.cos(endAngleRad),
          y: rInner * Math.sin(endAngleRad),
        };

        const largeArcFlagOuter = endAngleRad - startAngleRad > Math.PI ? 1 : 0;
        const largeArcFlagInner = endAngleRad - startAngleRad > Math.PI ? 1 : 0;

        const capRadius = (rOuter - rInner) / 2;
        const pathData = [
          `M ${p_os.x} ${p_os.y}`,
          `L ${p_is.x} ${p_is.y}`,
          `A ${rInner} ${rInner} 0 ${largeArcFlagInner} 1 ${p_ie.x} ${p_ie.y}`,
          `A ${capRadius} ${capRadius} 0 0 1 ${p_oe.x} ${p_oe.y}`,
          `A ${rOuter} ${rOuter} 0 ${largeArcFlagOuter} 0 ${p_os.x} ${p_os.y}`,
          "Z",
        ].join(" ");

        const pathElement = container
          .append("path")
          .attr("d", pathData)
          .attr("fill", d.color)
          .attr("opacity", isOtherSelected ? 0.3 : 1)
          .style("cursor", "pointer")
          .style("transition", "all 0.3s ease")
          .on("click", (event) => {
            event.stopPropagation();
            const newIndex = isSelected ? null : index;
            setSelectedSegmentIndex(newIndex);
            setSelectedSegment(isSelected ? null : d.name);
            setShowDemographics(!isSelected);
            if (!isSelected) onSegmentClick(d.name);
          });
        if (d.percentage > 1) {
          const capRadius = (rOuter - rInner) / 2;
          const capCenterRadius = rInner + capRadius;
          const capX = Math.cos(endAngleRad) * capCenterRadius;
          const capY = Math.sin(endAngleRad) * capCenterRadius;

          container
            .append("circle")
            .attr("cx", capX)
            .attr("cy", capY)
            .attr("r", capRadius)
            .attr("fill", d.color)
            .attr("opacity", isOtherSelected ? 0.3 : 1)
            .style("pointer-events", "none");
        }
        if (isSelected) {
          pathElement
            .attr(
              "stroke",
              d3.color(d.color)?.darker(0.7).toString() || d.color
            )
            .attr("stroke-width", 2);
        }
      }
    });

    container
      .append("line")
      .attr("x1", 0)
      .attr("y1", -data[0].outerRadius - 5)
      .attr("x2", 0)
      .attr("y2", -data[2].innerRadius + 5)
      .attr("stroke", "#555")
      .attr("stroke-width", 1.5)
      .attr("stroke-linecap", "round");

    const legend = svg
      .append("g")
      .attr("class", "legend")
      .attr(
        "transform",
        `translate(${chartCenterX + 80}, ${chartCenterY - 25})`
      );

    data.forEach((d, index) => {
      const isSelected = selectedSegmentIndex === index;
      const isOtherSelected = selectedSegmentIndex !== null && !isSelected;
      const opacity = isOtherSelected ? 0.4 : 1;

      const legendItem = legend
        .append("g")
        .attr("transform", `translate(0, ${index * 20})`)
        .style("opacity", opacity)
        .style("cursor", "pointer")
        .on("click", (event) => {
          event.stopPropagation();
          const newIndex = isSelected ? null : index;
          setSelectedSegmentIndex(newIndex);
          setSelectedSegment(isSelected ? null : d.name);
          setShowDemographics(!isSelected);
          if (!isSelected) onSegmentClick(d.name);
        });

      legendItem
        .append("circle")
        .attr("cx", 2)
        .attr("cy", 25)
        .attr("r", 4)
        .attr("fill", d.color);
      const displayValue = showPercentage
        ? `${d.percentage.toFixed(0)}%`
        : d.value.toString();
      legendItem
        .append("text")
        .attr("x", 10)
        .attr("y", 27.5)
        .text(`${d.name} - ${displayValue}`)
        .style("font-size", "11px")
        .style("font-weight", isSelected ? "700" : "500")
        .style("fill", "#333");
    });
  }, [
    attendanceData,
    showPercentage,
    selectedSegmentIndex,
    onSegmentClick,
    setSelectedSegmentIndex,
    setSelectedSegment,
    setShowDemographics,
  ]);

  return (
    <svg
      ref={svgRef}
      width={230}
      height={170}
      className="d3-radial-chart-svg"
    />
  );
};
const AttendanceDistributionCard: React.FC<AttendanceDistributionCardProps> = ({
  refreshData,
  setRefreshData,
  branchId,
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(true);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [attendanceData, setAttendanceData] =
    useState<AttendanceData>(getInitialData);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const [showDemographics, setShowDemographics] = useState<boolean>(false);
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState<
    number | null
  >(null);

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

  const handleToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const fetchAttendanceData = useCallback((): void => {
    if (!branchId) {
      setIsLoading(false);
      setAttendanceData(getInitialData());
      return;
    }
    setIsLoading(true);
    const params = `?branchId=${branchId}`;
    apiGet(`${API.ATTENDANCE_DISTRIBUTION_API}${params}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setAttendanceData(response.data);
        } else {
          showAlert(message || "Failed to fetch attendance data", "error");
          setAttendanceData(getInitialData());
        }
      })
      .catch((error) => {
        showAlert("An error occurred while fetching attendance data.", "error");
        setAttendanceData(getInitialData());
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [branchId, showAlert]);
  useEffect(() => {
    fetchAttendanceData();
  }, [branchId]);

  useEffect(() => {
    if (refreshData) {
      fetchAttendanceData();
      setRefreshData(false);
    }
  }, [refreshData, setRefreshData, fetchAttendanceData]);

  type SegmentKey = "Regular" | "Occasional" | "Irregular";

  const getDemographicData = (segment: SegmentKey) => {
    const segmentKey = segment.toLowerCase() as keyof Omit<
      AttendanceData,
      "totalClients" | "attendance"
    >;
    return attendanceData[segmentKey] || { male: 0, female: 0 };
  };

  const handleSegmentClick = useCallback((segmentName: string) => {
    setSelectedSegment(segmentName);
    setShowDemographics(true);
  }, []);

  const DemographicTooltip = () => {
    if (!showDemographics || !selectedSegment) return null;
    const demographic = getDemographicData(selectedSegment as SegmentKey);
    const handleClose = () => {
      setShowDemographics(false);
      setSelectedSegment(null);
      setSelectedSegmentIndex(null);
    };
    useEffect(() => {
      const handleClickOutside = () => handleClose();
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }, []);
    return (
      <Box
        className="demographic-tooltip-small"
        onClick={(e) => e.stopPropagation()}
      >
        <Box className="demographic-breakdown">
          <Box className="demographic-item">
            <MaleIcon className="male-icon" />
            <Typography variant="caption" className="demographic-text">
              Male :{" "}
              <span className="demographic-value"> {demographic.male}</span>
            </Typography>
          </Box>
          <Box className="demographic-item">
            <FemaleIcon className="female-icon" />
            <Typography variant="caption" className="demographic-text">
              Female :{" "}
              <span className="demographic-value"> {demographic.female}</span>
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>): void =>
    setAnchorEl(event.currentTarget);
  const handleMenuClose = (): void => setAnchorEl(null);

  if (isLoading) {
    return (
      <Box className="attendance-distribution-wrapper">
        <Card className="attendance-distribution-card loading">
          <CircularProgress size={40} />
        </Card>
      </Box>
    );
  }

  return (
    <Box className="attendance-distribution-wrapper">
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
        onClick={() => showAlert("Messages would open here.", "info")}
      >
        {showMessageIcon && <MessageIcon className="message-icon" />}
      </Box>
      <Card className="attendance-distribution-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={AttendanceDistributionIcon}
                  alt="attendance icon"
                  className="filter-icon"
                />
              </Box>
              <Typography variant="subtitle1" className="title-text">
                Attendance Distribution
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
                <MenuItem onClick={handleMenuClose}>
                  <Typography variant="body2">Settings</Typography>
                </MenuItem>
              </Menu>
            </Box>
          </Box>
          <Box className="attendance-body-content">
            <Box className="attendance-left-panel">
              <Box className="attendance-chart-wrapper">
                <D3RadialChart
                  attendanceData={attendanceData}
                  showPercentage={showPercentage}
                  onSegmentClick={handleSegmentClick}
                  selectedSegmentIndex={selectedSegmentIndex}
                  setSelectedSegmentIndex={setSelectedSegmentIndex}
                  setSelectedSegment={setSelectedSegment}
                  setShowDemographics={setShowDemographics}
                />
              </Box>
            </Box>
            <Box className="attendance-stats-area">
              <Box className="total-clients-section">
                <Typography className="total-clients-label">
                  Total Clients
                </Typography>
                <Typography className="total-clients-value">
                  <CountUp end={attendanceData.totalClients} duration={1.5} />
                </Typography>
              </Box>
              <Box className="overall-attendance-display">
                <Typography
                  variant="body2"
                  className="overall-attendance-label"
                >
                  Attendance
                </Typography>
                <Typography variant="h4" className="overall-attendance-value">
                  <CountUp
                    end={attendanceData.attendance}
                    duration={1.5}
                    decimals={1}
                  />{" "}
                  %
                </Typography>
              </Box>
            </Box>
          </Box>
          <DemographicTooltip />
        </CardContent>
      </Card>
    </Box>
  );
};

export default AttendanceDistributionCard;
