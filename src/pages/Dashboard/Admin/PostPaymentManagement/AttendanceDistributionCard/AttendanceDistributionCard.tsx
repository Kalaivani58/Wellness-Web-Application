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
import * as d3 from 'd3';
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
};

interface AttendanceData {
  totalAttendance: number;
  regular: number;
  occasional: number;
  irregular: number;
}

const AttendanceDistributionCard: React.FC<AttendanceDistributionCardProps> = ({
  refreshData,
  setRefreshData,
}) => {
  const [showPercentage, setShowPercentage] = useState<boolean>(true);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [attendanceData, setAttendanceData] = useState<AttendanceData | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

  const [showDemographics, setShowDemographics] = useState<boolean>(false);
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [selectedSegmentIndex, setSelectedSegmentIndex] = useState<number | null>(null);

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ): void => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const handleToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string | null
  ): void => {
    if (newValue !== null) {
      setShowPercentage(newValue === "%");
    }
  };

  const fetchAttendanceData = (): void => {
    setIsLoading(true);
    const mockData: AttendanceData = {
      totalAttendance: 200,
      regular: 100,
      occasional: 60,
      irregular: 50,
    };
    setTimeout(() => {
      setAttendanceData(mockData);
      setIsLoading(false);
    }, 1000);
  };

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  useEffect(() => {
    if (refreshData) {
      fetchAttendanceData();
      setRefreshData(false);
    }
  }, [refreshData, setRefreshData]);

  type SegmentKey = 'Regular' | 'Occasional' | 'Irregular';

  const getDemographicData = (segment: SegmentKey) => {
    const demographics: Record<SegmentKey, { male: number; female: number }> = {
      Regular: { male: 60, female: 60 },
      Occasional: { male: 25, female: 15 },
      Irregular: { male: 20, female: 20 }
    };
    return demographics[segment] || { male: 0, female: 0 };
  };

  type D3RadialChartProps = {
    attendanceData: AttendanceData;
    showPercentage: boolean;
    onSegmentClick: (segmentName: string) => void;
  };

  const D3RadialChart: React.FC<D3RadialChartProps> = ({ attendanceData, showPercentage, onSegmentClick }) => {
    const svgRef = useRef(null);

    const drawChart = useCallback(() => {
      if (!attendanceData || !svgRef.current) return;

      const svg = d3.select(svgRef.current);
      svg.selectAll('*').remove();

      const width = 250;
      const height = 50;
      const centerX = width / 2 - 40;
      const centerY = height - 5;

      const data = [
        {
          name: 'Regular',
          value: attendanceData.regular,
          color: '#6FD195',
          innerRadius: 70,
          outerRadius: 60
        },
        {
          name: 'Occasional',
          value: attendanceData.occasional,
          color: '#FFAE4C',
          innerRadius: 57,
          outerRadius: 50
        },
        {
          name: 'Irregular',
          value: attendanceData.irregular,
          color: '#FF5A5F',
          innerRadius: 47,
          outerRadius: 41
        }
      ];

      const container = svg.append('g')
        .attr('transform', `translate(${centerX}, ${centerY})`);
      container.append('line')
        .attr('x1', -1)
        .attr('y1', - (data[0].outerRadius + data[data.length - 1].innerRadius) / 2 + 17)
        .attr('x2', -1)
        .attr('y2', - (data[0].outerRadius + data[data.length - 1].innerRadius) / 2 - 19)
        .attr('stroke', '#000')
        .attr('stroke-width', 1)
        .style('pointer-events', 'none');
      data.forEach((d, index) => {
        const rInner = d.innerRadius;
        const rOuter = d.outerRadius;

        const isSelected = selectedSegmentIndex === index;
        const isOtherSelected = selectedSegmentIndex !== null && selectedSegmentIndex !== index;
        const maxAngle = Math.PI;
        const arcAngle = (d.value / 100) * maxAngle;
        const backgroundArc = d3.arc()
          .innerRadius(d.innerRadius)
          .outerRadius(d.outerRadius)
          .startAngle(0)
          .endAngle(Math.PI)
          .cornerRadius(3);

        container.append('path')
          .attr('d', backgroundArc())
          .attr('fill', '#fff')
          .attr('opacity', 0.3)
          .style('pointer-events', 'none');

        const startAngleRad = 0;
        const endAngleRad = arcAngle;
        const p_os = { x: rOuter * Math.cos(startAngleRad - Math.PI / 2), y: rOuter * Math.sin(startAngleRad - Math.PI / 2) };
        const p_is = { x: rInner * Math.cos(startAngleRad - Math.PI / 2), y: rInner * Math.sin(startAngleRad - Math.PI / 2) };
        const p_oe = { x: rOuter * Math.cos(endAngleRad - Math.PI / 2), y: rOuter * Math.sin(endAngleRad - Math.PI / 2) };
        const p_ie = { x: rInner * Math.cos(endAngleRad - Math.PI / 2), y: rInner * Math.sin(endAngleRad - Math.PI / 2) };

        const largeArcFlagOuter = (endAngleRad - startAngleRad) > Math.PI ? 1 : 0;
        const largeArcFlagInner = (endAngleRad - startAngleRad) > Math.PI ? 1 : 0;

        const capRadius = (rOuter - rInner) / 2;
        const pathData = [
          `M ${p_os.x} ${p_os.y}`,
          `L ${p_is.x} ${p_is.y}`,
          `A ${rInner} ${rInner} 0 ${largeArcFlagInner} 1 ${p_ie.x} ${p_ie.y}`,

          `A ${capRadius} ${capRadius} 0 0 1 ${p_oe.x} ${p_oe.y}`,
          `A ${rOuter} ${rOuter} 0 ${largeArcFlagOuter} 0 ${p_os.x} ${p_os.y}`,
          'Z'
        ].join(' ');

        const pathElement = container.append('path')
          .attr('d', pathData)
          .attr('fill', d.color)
          .attr('opacity', isOtherSelected ? 0.3 : 1)
          .style('cursor', 'pointer')
          .style('transition', 'all 0.3s ease')
          .on('click', function (event) {
            event.stopPropagation();
            if (selectedSegmentIndex === index) {
              setSelectedSegmentIndex(null);
              setSelectedSegment(null);
              setShowDemographics(false);
            } else {
              setSelectedSegmentIndex(index);
              setSelectedSegment(d.name);
              onSegmentClick(d.name);
            }
          })
          .on('mouseenter', function (event) {
            if (!isOtherSelected) {
              d3.select(this)
                .transition()
                .duration(200)
                .style('filter', 'brightness(1.15)');
            }
          })
          .on('mouseleave', function (event) {
            if (!isOtherSelected) {
              d3.select(this)
                .transition()
                .duration(200)
                .style('filter', 'brightness(1)');
            }
          });

        if (isSelected) {
          pathElement
            .attr('stroke', d3.color(d.color)?.darker(0.7).toString() || d.color)
            .attr('stroke-width', 0);
        }
      });

      const legend = svg.append('g')
        .attr('class', 'legend')
        .attr('transform', `translate(${width - 90}, ${height + 10})`);

      data.forEach((d, index) => {
        const isSelected = selectedSegmentIndex === index;
        const isOtherSelected = selectedSegmentIndex !== null && selectedSegmentIndex !== index;
        const opacity = isOtherSelected ? 0.4 : 1;

        const legendItem = legend.append('g')
          .attr('transform', `translate(0, ${index * 20})`)
          .style('opacity', opacity)
          .style('cursor', 'pointer')
          .on('click', function (event) {
            event.stopPropagation();
            if (selectedSegmentIndex === index) {
              setSelectedSegmentIndex(null);
              setSelectedSegment(null);
              setShowDemographics(false);
            } else {
              setSelectedSegmentIndex(index);
              setSelectedSegment(d.name);
              onSegmentClick(d.name);
            }
            drawChart();
          });

        legendItem.append('circle')
          .attr('cx', 4)
          .attr('cy', 0)
          .attr('r', 4)
          .attr('fill', d.color);

        legendItem.append('text')
          .attr('x', 12)
          .attr('y', 4)
          .text(`${d.name} - ${d.value}${showPercentage ? '%' : ''}`)
          .style('font-size', '11px')
          .style('font-weight', isSelected ? '700' : '500')
          .style('fill', '#333');
      });

    }, [attendanceData, showPercentage, selectedSegmentIndex]);

    useEffect(() => {
      drawChart();
    }, [drawChart]);

    return (
      <svg
        ref={svgRef}
        width={200}
        height={120}
        style={{ overflow: 'visible' }}
      />
    );
  };

  const handleSegmentClick = (segmentName: string) => {
    setSelectedSegment(segmentName);
    setShowDemographics(true);
  };

  const DemographicTooltip = () => {
    if (!showDemographics || !selectedSegment) return null;

    const demographic = getDemographicData(selectedSegment as SegmentKey);

    const handleClose = () => {
      setShowDemographics(false);
      setSelectedSegment(null);
      setSelectedSegmentIndex(null);
    };
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        handleClose();
      };

      if (showDemographics) {
        document.addEventListener('click', handleClickOutside);
      }

      return () => {
        document.removeEventListener('click', handleClickOutside);
      };
    }, [showDemographics]);

    const handleTooltipClick = (event: React.MouseEvent) => {
      event.stopPropagation();
    };

    return (
      <Box className="demographic-tooltip-small" onClick={handleTooltipClick}>

        <Box className="demographic-breakdown">
          <Box className="demographic-item">
            <MaleIcon sx={{ fontSize: 16, color: "rgba(2, 152, 226, 1)" }} />
            <Typography variant="caption" className="demographic-text">
              Male : <span className="demographic-value"> {demographic.male}</span>
            </Typography>
          </Box>

          <Box className="demographic-item">
            <FemaleIcon sx={{ fontSize: 16, color: "rgba(230, 0, 127, 1)" }} />
            <Typography variant="caption" className="demographic-text">
              Female : <span className="demographic-value"> {demographic.female}</span>
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>): void => setAnchorEl(event.currentTarget);
  const handleMenuClose = (): void => setAnchorEl(null);
  const handleSettingsClick = (): void => handleMenuClose();
  const handleMessageClick = (): void => showAlert("Messages for Attendance Distribution would open here.", "info");

  if (isLoading || !attendanceData) {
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
        onClick={handleMessageClick}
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
                <ToggleButton value="#" aria-label="numbers">#</ToggleButton>
                <ToggleButton value="%" aria-label="percentage">%</ToggleButton>
              </ToggleButtonGroup>
              <IconButton size="small" onClick={handleMenuOpen} className="menu-button">
                <MoreVertIcon fontSize="small" />
              </IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                <MenuItem onClick={handleSettingsClick}>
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
                />
              </Box>
            </Box>
            <Box className="attendance-stats-area">
              <Box className="total-clients-section">
                <Typography className="total-clients-label">
                  Total Clients
                </Typography>
                <Typography className="total-clients-value">
                  <CountUp end={attendanceData.totalAttendance} duration={1.5} />
                </Typography>
              </Box>

              <Box className="overall-attendance-display">
                <Typography variant="body2" className="overall-attendance-label">Attendance</Typography>
                <Typography variant="h4" className="overall-attendance-value">
                  {attendanceData.regular}{showPercentage ? "%" : ""}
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