import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { SelectChangeEvent } from "@mui/material/Select";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./RatingsByCategoryCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import category from "../../../../../../../src/assets/media/gif/category.gif";

interface RatingCategoryData {
  name: string;
  Service: number;
  Employee: number;
  Sentiment: number;
}

interface Category {
  id: number;
  name: string;
}

interface ServiceType {
  id: number;
  name: string;
  categories: Category[];
}

interface RatingsByCategoryCardProps {
  branchId: number | null;
  refreshData: boolean;
  setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
  currentMonth: number;
}

const categoryColors = {
  Service: "#7086FD",
  Employee: "#6FD195",
  Sentiment: "#FFAE4C",
};

const RatingsByCategoryCard: React.FC<RatingsByCategoryCardProps> = ({
  branchId,
  refreshData,
  setRefreshData,
  currentMonth,
}) => {
  const [ratingsData, setRatingsData] = useState<RatingCategoryData[]>([]);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | "">("");

  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = useCallback(
    (message: string, severity: "error" | "warning" | "info" | "success") => {
      setIsAlertVisible(true);
      setAlertMessage(message);
      setAlertSeverity(severity);
    },
    []
  );

  // const fetchRatingsData = useCallback(() => {
  //   if (!branchId || !selectedServiceId) {
  //     setRatingsData([]);
  //     return;
  //   }

  //   setLoading(true);
  //   const params = new URLSearchParams({
  //     branchId: branchId.toString(),
  //     month: currentMonth.toString(),
  //   });

  //   apiGet(`${API.GET_CATEGORY_WISE_RATINGS_API}?${params}`)
  //     .then((response) => {
  //       if (response.success && Array.isArray(response.data)) {
  //         if (response.data.length === 0) {
  //           const selectedService = serviceTypes.find(
  //             (s) => s.id === selectedServiceId
  //           );
  //           const fallback =
  //             selectedService?.categories.map((c) => ({
  //               name: c.name,
  //               Service: 0,
  //               Employee: 0,
  //               Sentiment: 0,
  //             })) || [];
  //           setRatingsData(fallback);
  //           return;
  //         }
  //         const formattedData = response.data.map((item: any) => ({
  //           name:
  //             categoryIdToNameMap.get(item.serviceCategoryId) ||
  //             `Category ${item.serviceCategoryId}`,
  //           Service: item.Service || 0,
  //           Employee: item.Employee || 0,
  //           Sentiment: item.Sentiment || 0,
  //         }));
  //         setRatingsData(formattedData);
  //       } else {
  //         setRatingsData([]);
  //       }
  //     })
  //     .catch(() => {
  //       showAlert("Failed to fetch ratings by category", "error");
  //       setRatingsData([]);
  //     })
  //     .finally(() => {
  //       setLoading(false);
  //       if (refreshData) setRefreshData(false);
  //     });
  // }, [
  //   branchId,
  //   selectedServiceId,
  //   refreshData,
  //   showAlert,
  //   setRefreshData,
  //   categoryIdToNameMap,
  //   serviceTypes,
  // ]);

  const fetchRatingsData = useCallback(() => {
    if (!branchId) {
      setRatingsData([]);
      return;
    }

    setLoading(true);
    const params = new URLSearchParams({
      branchId: branchId.toString(),
      month: currentMonth.toString(),
    });

    apiGet(`${API.GET_CATEGORY_WISE_RATINGS_API}?${params}`)
      .then((response) => {
        if (response?.status?.code === 1000 && Array.isArray(response.data)) {
          const apiData = response.data;

          const formattedData = apiData.map((item: any) => ({
            name: item.serviceName, 
            Service: item.Service || 0,
            Employee: item.Employee || 0,
            Sentiment: item.Sentiment || 0,
          }));

          setRatingsData(formattedData);
        } else {
          setRatingsData([]);
        }
      })
      .catch(() => {
        showAlert("Failed to fetch ratings by category", "error");
        setRatingsData([]);
      })
      .finally(() => {
        setLoading(false);
        if (refreshData) setRefreshData(false);
      });
  }, [branchId, currentMonth, refreshData, showAlert, setRefreshData]);

  useEffect(() => {
    fetchRatingsData();
  }, [fetchRatingsData]);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) =>
    setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleServiceFilterChange = (event: SelectChangeEvent<number>) => {
    setSelectedServiceId(event.target.value as number);
    handleMenuClose();
  };

  if (loading && ratingsData.length === 0) {
    return (
      <Card className="ratings-by-category-card loading">
        <CardContent className="loader-wrapper">
          <CircularProgress size={40} />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="ratings-by-category-card">
        <CardContent className="card-content">
          <Box className="card-header">
            <Box className="card-title">
              <Box className="icon-container">
                <img
                  src={category}
                  alt="category  Icon"
                  className="category-icon"
                />
              </Box>
              <Typography className="card-title" variant="subtitle1">
                Rating By category
              </Typography>
            </Box>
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
              PaperProps={{ sx: { p: 1, minWidth: 200 } }}
            >
              <FormControl fullWidth size="small" sx={{ p: 1 }}>
                <InputLabel>Service</InputLabel>
                <Select
                  value={selectedServiceId}
                  label="Service"
                  onChange={handleServiceFilterChange}
                >
                  {serviceTypes.map((st) => (
                    <MenuItem key={st.id} value={st.id}>
                      {st.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Menu>
          </Box>
          <Box className="category-ratings-chart">
            {loading && (
              <CircularProgress
                size={24}
                sx={{ position: "absolute", top: 10, right: 10, zIndex: 1 }}
              />
            )}
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={ratingsData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 40 }}
                barGap={3}
                barCategoryGap={"70%"}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={true}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  axisLine={false}
                  tickLine={false}
                  tick={({ x, y }) => (
                    <text x={x} y={y + 15} textAnchor="middle" fontSize="1rem">
                      ⭐
                    </text>
                  )}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={true}
                  tickLine={false}
                  width={100}
                />
                <Tooltip cursor={{ fill: "rgba(238, 240, 242, 0.5)" }} />
                <Bar
                  dataKey="Service"
                  fill={categoryColors.Service}
                  barSize={8}
                  radius={[0, 5, 5, 0]}
                />
                <Bar
                  dataKey="Employee"
                  fill={categoryColors.Employee}
                  barSize={8}
                  radius={[0, 5, 5, 0]}
                />
                <Bar
                  dataKey="Sentiment"
                  fill={categoryColors.Sentiment}
                  barSize={8}
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
            <Box className="category-legend">
              {Object.entries(categoryColors).map(([name, color]) => (
                <Box key={name} className="legend-item">
                  <Box
                    className="legend-dot"
                    style={{ backgroundColor: color }}
                  />{" "}
                  {name}
                </Box>
              ))}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </>
  );
};

export default RatingsByCategoryCard;
