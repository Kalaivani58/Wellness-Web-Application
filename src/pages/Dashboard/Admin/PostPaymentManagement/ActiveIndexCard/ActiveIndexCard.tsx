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
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList, ReferenceLine, Cell } from 'recharts';
import MoreVertIcon from "@mui/icons-material/MoreVert";
import MessageIcon from "@mui/icons-material/Message";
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


const ActiveIndexCard: React.FC<ActiveIndexCardProps> = ({ refreshData, setRefreshData }) => {
  const navigate = useNavigate();
  const [showPercentage, setShowPercentage] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [showMessageIcon, setShowMessageIcon] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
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
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);
  const [demographicData] = useState({
    activeLeads: 20,
    male: 10,
    female: 10
  });
  function lightenColor(hex: string, percent: number) {
    const cleanHex = hex.replace('#', '');
    const r = parseInt(cleanHex.substr(0, 2), 16);
    const g = parseInt(cleanHex.substr(2, 2), 16);
    const b = parseInt(cleanHex.substr(4, 2), 16);

    const newR = Math.min(255, r + Math.floor((255 - r) * (percent / 100)));
    const newG = Math.min(255, g + Math.floor((255 - g) * (percent / 100)));
    const newB = Math.min(255, b + Math.floor((255 - b) * (percent / 100)));

    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  }
  const totalClients = activeIndexData.totalCustomers || 200;

  const barChartData = [
    { label: '10%', filled: 10, color: '#FF3B30', group: 'Lowly Active', male: 6, female: 4 },
    { label: '20%', filled: 25, color: '#FF5E3A', group: 'Lowly Active', male: 15, female: 10 },
    { label: '30%', filled: 20, color: '#FF9500', group: 'Lowly Active', male: 12, female: 8 },
    { label: '40%', filled: 20, color: '#FFCC00', group: 'Moderately Active', male: 11, female: 9 },
    { label: '50%', filled: 10, color: '#FFE600', group: 'Moderately Active', male: 5, female: 5 },
    { label: '60%', filled: 30, color: '#E5FF00', group: 'Moderately Active', male: 18, female: 12 },
    { label: '70%', filled: 15, color: '#B2FF59', group: 'Highly Active', male: 8, female: 7 },
    { label: '80%', filled: 20, color: '#76FF03', group: 'Highly Active', male: 10, female: 10 },
    { label: '90%', filled: 30, color: '#32CD32', group: 'Highly Active', male: 16, female: 14 },
    { label: '100%', filled: 20, color: '#00C853', group: 'Highly Active', male: 12, female: 8 },
  ].map((bar, index) => ({
    ...bar,
    empty: totalClients - bar.filled,
    lightColor: lightenColor(bar.color, 80),
    isSelected: selectedBarIndex === index,
    isDimmed: selectedBarIndex !== null && selectedBarIndex !== index
  }));
  const handleBarClick = (data: any, index: number) => {
    if (selectedBarIndex === index) {
      setSelectedBarIndex(null);
    } else {
      setSelectedBarIndex(index);
    }
  };
  const DemographicTooltip = ({
    data,
    position
  }: {
    data: any;
    position: { x: string; y: number }
  }) => {
    return (
      <Box
        sx={{
          position: 'absolute',
          left: position.x,
          top: position.y - 60,
          background: 'rgba(255, 255, 255, 0.4)',
          border: '1px solid #e0e0e0',
          borderRadius: 1,
          padding: 0.5,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          minWidth: 110,
          maxWidth: 150,
          zIndex: 1000,
          transform: 'translateX(-50%)',
          backdropFilter: 'blur(4px)'
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 4fr 2fr',
            gap: 0.4,
            alignItems: 'center',
            fontSize: 9
          }}
        >
          <Box />
          <Typography sx={{ fontSize: 10, color: '#666' }}>
            Active Leads
          </Typography>
          <Typography sx={{ fontSize: 10, fontWeight: 600, color: '#000' }}>
            {data.filled}
          </Typography>


          <MaleIcon sx={{ fontSize: 10, color: '#2196f3' }} />
          <Typography sx={{ fontSize: 10, color: '#666' }}>
            Male
          </Typography>
          <Typography sx={{ fontSize: 10, fontWeight: 600, color: '#000' }}>
            {data.male}
          </Typography>


          <FemaleIcon sx={{ fontSize: 10, color: '#e91e63' }} />
          <Typography sx={{ fontSize: 10, color: '#666' }}>
            Female
          </Typography>
          <Typography sx={{ fontSize: 10, fontWeight: 600, color: '#000' }}>
            {data.female}
          </Typography>
        </Box>
      </Box>
    );
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.chart-container')) {
        setSelectedBarIndex(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);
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
          <Box className="total-clients-section">
            <Typography className="total-clients-label">
              Total Clients&nbsp;:
            </Typography>
            <Typography className="total-clients-value">
              <CountUp end={activeIndexData.totalCustomers} duration={1.5} />
            </Typography>
          </Box>

          <Box className="chart-stats-container">
            <Box className="chart-container" sx={{ position: 'relative' }}>
              <ResponsiveContainer width="100%" height={155}>
                <BarChart className="bar-chart"
                  data={barChartData}
                  margin={{ top: 20, right: 10, left: 10, bottom: 30 }}
                  barCategoryGap={4}
                >
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#00000080' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide domain={[0, totalClients]} />

                  <Bar className="filled-bar"
                    dataKey="filled"
                    stackId="stack"
                    radius={[0, 0, 4, 4]}
                    maxBarSize={40}
                  >
                    {/* <LabelList className="label-list"
                      dataKey="filled"
                      position="inside"
                      style={{
                        fontSize: 10,
                        fill: '#00000080',
                        fontWeight: 500,
                      }}
                    /> */}
                    {barChartData.map((entry, index) => (
                      <Cell
                        key={`filled-${index}`}
                        fill={entry.isDimmed ? `${entry.color}40` : entry.color}
                        style={{
                          cursor: 'pointer',
                          transition: 'fill 0.3s ease'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBarClick(entry, index);
                        }}
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="empty"
                    stackId="stack"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                    onClick={(data, index) => handleBarClick(data, index)}
                    style={{ cursor: 'pointer' }}
                  >
                    <LabelList
                      dataKey="filled"
                      position="top"
                      style={{
                        fontSize: 8,
                        fill: '#00000080',
                        fontWeight: 500,
                      }}
                    />  
                    {barChartData.map((entry, index) => (
                      <Cell
                        key={`empty-${index}`}
                        fill={entry.isDimmed ? `${entry.lightColor}40` : entry.lightColor}
                        style={{
                          cursor: 'pointer',
                          transition: 'fill 0.3s ease'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBarClick(entry, index);
                        }}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                <line
                  x1="31%"
                  y1="10%"
                  x2="31%"
                  y2="65%"
                  stroke="#333"
                  strokeWidth={2}
                  strokeDasharray="5,2"
                />
                <line
                  x1="60%"
                  y1="10%"
                  x2="60%"
                  y2="65%"
                  stroke="#333"
                  strokeWidth={2}
                  strokeDasharray="5,2"
                />
              </svg>
              {selectedBarIndex !== null && (
                <DemographicTooltip
                  data={barChartData[selectedBarIndex]}
                  position={{
                    x: `${(selectedBarIndex + 0.5) * (100 / barChartData.length)}%`,
                    y: 20
                  }}
                />
              )}

              <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: -4, px: 1 }}>
                <Typography sx={{ fontSize: 10, color: '#171E2E', fontWeight: 600 }}>Lowly Active</Typography>
                <Typography sx={{ fontSize: 10, color: '#171E2E', fontWeight: 600, paddingRight: 4 }}>Moderately Active</Typography>
                <Typography sx={{ fontSize: 10, color: '#171E2E', fontWeight: 600 }}>Highly Active</Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box >
  );
};

export default ActiveIndexCard;