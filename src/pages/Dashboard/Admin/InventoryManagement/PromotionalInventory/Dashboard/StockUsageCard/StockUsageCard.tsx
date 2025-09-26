import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Box,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
} from "recharts";

import "./StockUsageCard.scss";
import stock from "../../../../../../../assets/media/gif/stock.gif";
import { apiGet } from "../../../../../../../services/ApiServices";
import * as API from "../../../../../../../constants/api";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";

interface StockUsageCardProps {
  branchId: number | null;
  isDataChanged: boolean;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

// const dailyData = [
//   { shaker: 120, tshirt: 45, voucher: 190 },
//   { shaker: 140, tshirt: 70, voucher: 200 },
//   { shaker: 30, tshirt: 25, voucher: 95 },
//   { shaker: 180, tshirt: 110, voucher: 210 },
//   { shaker: 30, tshirt: 25, voucher: 135 },
//   { shaker: 160, tshirt: 110, voucher: 200 },
//   { shaker: 190, tshirt: 90, voucher: 220 },
// ];

// const monthlyData = [
//   { week: "Week 1", shaker: 110, tshirt: 65, voucher: 180 },
//   { week: "Week 2", shaker: 130, tshirt: 80, voucher: 210 },
//   { week: "Week 3", shaker: 90, tshirt: 50, voucher: 150 },
//   { week: "Week 4", shaker: 150, tshirt: 100, voucher: 220 },
//   { week: "Week 5", shaker: 125, tshirt: 75, voucher: 190 },
// ];

// const legendItems = [
//   { key: "shaker", color: "#2ecc71", name: "Gym Shaker Bottle" },
//   { key: "tshirt", color: "#3498db", name: "Gym T-Shirt" },
//   { key: "voucher", color: "#f39c12", name: "₹200 Voucher" },
// ];

interface CustomDotProps {
  cx?: number;
  cy?: number;
  stroke?: string;
}

const CustomizedDot: React.FC<CustomDotProps> = ({ cx, cy, stroke }) => {
  if (cx === undefined || cy === undefined) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={8} fill={stroke} fillOpacity={0.3} />
      <circle cx={cx} cy={cy} r={4} fill={stroke} />
    </g>
  );
};

const StockUsageCard: React.FC<StockUsageCardProps> = ({
  branchId,
  isDataChanged,
  setIsDataChanged,
}) => {
  const [timePeriod, setTimePeriod] = useState<string>("D");
  const colorPalette = [
    "#2ecc71",
    "#3498db",
    "#f39c12",
    "#9b59b6",
    "#e74c3c",
    "#1abc9c",
    "#e67e22",
  ];

  const [chartData, setChartData] = useState<any[]>([]);
  const [chartKeys, setChartKeys] = useState<string[]>([]);
  const [chartColors, setChartColors] = useState<Record<string, string>>({});

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  // useEffect(() => {
  //   const today = new Date();
  //   let newData: any[] = [];

  //   switch (timePeriod) {
  //     case "M":
  //       newData = monthlyData.map((d) => ({ ...d, label: d.week }));
  //       break;
  //     case "W": {
  //       const startOfThisWeek = startOfWeek(today, { weekStartsOn: 1 });
  //       newData = dailyData.map((dataPoint, index) => {
  //         const day = addDays(startOfThisWeek, index);
  //         return {
  //           ...dataPoint,
  //           label: format(day, "yyyy/MM/dd"),
  //         };
  //       });
  //       break;
  //     }
  //     case "D":
  //     default:
  //       newData = [...Array(7)].map((_, index) => {
  //         const day = subDays(today, 6 - index);
  //         return {
  //           ...dailyData[index],
  //           label: format(day, "yyyy/MM/dd"),
  //         };
  //       });
  //       break;
  //   }
  //   setChartData(newData);
  //   fetchInventoryItemsStockUsage();
  // }, [timePeriod]);

  const transformStockUsageDynamic = (
    stockUsage: Record<string, { period: string; count: number }[]>
  ) => {
    const itemNames = Object.keys(stockUsage);
    if (itemNames.length === 0) return { chartArray: [], keys: [] };

    // Take periods from the first item
    const firstItemPeriods = stockUsage[itemNames[0]].map((x) => x.period);

    const chartArray = firstItemPeriods.map((period) => {
      const dataPoint: Record<string, any> = { label: period };
      itemNames.forEach((itemName) => {
        dataPoint[itemName] =
          stockUsage[itemName]?.find((x) => x.period === period)?.count || 0;
      });
      return dataPoint;
    });

    return { chartArray, keys: itemNames };
  };

  const fetchInventoryItemsStockUsage = () => {
    if (!branchId) return;
    const params = new URLSearchParams();
    params.append("branchId", branchId.toString());
    params.append("interval", timePeriod);

    apiGet(`${API.GET_STOCK_USAGE_OVER_TIME_API}?${params.toString()}`)
      .then((res) => {
        if (res?.status.code === 1000) {
          const { chartArray, keys } = transformStockUsageDynamic(
            res.data.stockUsage
          );
          setChartData(chartArray);
          setChartKeys(keys);
          const colors: Record<string, string> = {};
          keys.forEach((key, index) => {
            colors[key] = colorPalette[index % colorPalette.length];
          });
          setChartColors(colors);
          setIsDataChanged(false);
        } else {
          setChartData([]);
          setChartKeys([]);
          showAlert("Failed to fetch stock usage over time.", "error");
        }
      })
      .catch(() => {
        setChartData([]);
        setChartKeys([]);
        showAlert(
          "Error occurred while fetching stock usage over time. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    if (branchId || isDataChanged) {
      fetchInventoryItemsStockUsage();
    }
  }, [branchId, timePeriod, isDataChanged]);

  const handleTimePeriodChange = (
    _event: React.MouseEvent<HTMLElement>,
    newTimePeriod: string | null
  ) => {
    if (newTimePeriod !== null) {
      setTimePeriod(newTimePeriod);
    }
  };

  const yAxisDomain = [0, 250];
  const yAxisTicks = [0, 50, 100, 150, 200, 250];

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="stock-usage-card">
        <CardHeader
          avatar={
            <Box className="icon-stock-action">
              <img src={stock} alt="stock icon" className="gif-stock-action" />
            </Box>
          }
          title={
            <Typography variant="h6" className="card-header-title">
              Stock Usage Over Time
            </Typography>
          }
          action={
            <Box className="card-header-action">
              <ToggleButtonGroup
                value={timePeriod}
                exclusive
                onChange={handleTimePeriodChange}
                aria-label="Time period"
                className="time-toggle"
              >
                <ToggleButton value="D" aria-label="Day">
                  D
                </ToggleButton>
                <ToggleButton value="W" aria-label="Week">
                  W
                </ToggleButton>
                <ToggleButton value="M" aria-label="Month">
                  M
                </ToggleButton>
              </ToggleButtonGroup>
              {/* <IconButton aria-label="settings">
              <MoreVertIcon />
            </IconButton> */}
            </Box>
          }
        />
        <CardContent>
          <Box className="chart-layout-container">
            <Box className="y-axis-container">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 40, left: -20, bottom: 41 }}
                >
                  <YAxis
                    domain={yAxisDomain}
                    axisLine={false}
                    tickLine={false}
                    ticks={yAxisTicks}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>

            <Box className="chart-scroll-container">
              <Box className="chart-wrapper">
                <ResponsiveContainer width="200%" height={280}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 17, left: 30, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <ReferenceLine y={0} stroke="#888888" strokeWidth={1.5} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} />
                    <YAxis
                      domain={yAxisDomain}
                      axisLine={false}
                      tickLine={false}
                      ticks={yAxisTicks}
                      hide={true}
                    />
                    <Tooltip />
                    {chartKeys.map((key) => (
                      <Line
                        key={key}
                        type="monotone"
                        dataKey={key}
                        name={key}
                        stroke={chartColors[key]}
                        strokeWidth={2}
                        dot={<CustomizedDot stroke={chartColors[key]} />}
                        activeDot={{ r: 6 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </Box>
          </Box>

          <Box className="custom-legend-container">
            {chartKeys.map((key) => (
              <Box key={key} className="custom-legend-item">
                <Box
                  className="legend-icon"
                  style={{ backgroundColor: chartColors[key] }}
                />
                <Typography variant="body2" className="legend-label">
                  {key}
                </Typography>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </>
  );
};

export default StockUsageCard;
