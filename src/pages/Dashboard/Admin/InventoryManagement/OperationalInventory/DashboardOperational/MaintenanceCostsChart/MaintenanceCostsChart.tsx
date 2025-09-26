import React, { useState, useEffect } from "react";
import { Card, CardHeader, Box } from "@mui/material";
// import { MoreVert } from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps,
} from "recharts";
import {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent";
import "./MaintenanceCostsChart.scss";
import maintenance from "../../../../../../../assets/media/gif/maintenance.gif";
import { apiGet } from "../../../../../../../services/ApiServices";
import * as API from "../../../../../../../constants/api";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";

interface MaintenanceCostsChartProps {
  branchId: number | null;
  isDataChanged: boolean;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

interface MaintenanceCostData {
  month: string;
  totalCost: number;
  totalEquipment: number;
}

// const data = [
//   { name: "Jan", cost: 1900, equipments: 4 },
//   { name: "Feb", cost: 2200, equipments: 5 },
//   { name: "Mar", cost: 2800, equipments: 5 },
//   { name: "Apr", cost: 4700, equipments: 6 },
//   { name: "May", cost: 4200, equipments: 7 },
//   { name: "Jun", cost: 3600, equipments: 6 },
//   { name: "Jul", cost: 4100, equipments: 7 },
//   { name: "Aug", cost: 4100, equipments: 1 },
//   { name: "Sep", cost: 4100, equipments: 4 },
//   { name: "Oct", cost: 4100, equipments: 8 },
//   { name: "Nov", cost: 4100, equipments: 3 },
//   { name: "Dec", cost: 4100, equipments: 2 },
// ];

const RupeeIcon = () => (
  <Box className="icon-maintenance-action">
    <img
      src={maintenance}
      alt="maintenance icon"
      className="gif-maintenance-action"
    />
  </Box>
);

const CustomTooltip = ({
  active,
  payload,
  label,
}: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    const dataPoint = payload[0].payload;
    return (
      <Box className="custom-tooltip">
        <p className="tooltip-line1">{`${label} : ₹${dataPoint.totalCost.toLocaleString()} spent`}</p>
        <p className="tooltip-line2">{`on ${dataPoint.totalEquipment} equipments`}</p>
      </Box>
    );
  }
  return null;
};

const MaintenanceCostsChart: React.FC<MaintenanceCostsChartProps> = ({
  branchId,
  isDataChanged,
  setIsDataChanged,
}) => {
  const [maintenanceCostData, setMaintenanceCostData] = useState<
    MaintenanceCostData[]
  >([]);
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

  const isSmallScreen =
    typeof window !== "undefined" && window.innerWidth < 500;

  const fetchEquipmentMaintenanceCost = () => {
    const url = `${API.GET_MAINTENANCE_COSTS_API}?branchId=${branchId}&months=12`;

    apiGet(url)
      .then((res) => {
        if (res?.status?.code === 1000) {
          const data = res?.data?.maintenanceCost || [];
          setMaintenanceCostData(data);
          setIsDataChanged(false);
        } else {
          setMaintenanceCostData([]);
          showAlert(
            res?.status?.message || "Failed to fetch maintenance cost data",
            "error"
          );
        }
      })
      .catch((_err) => {
        setMaintenanceCostData([]);
        showAlert("Error fetching maintenance cost data", "error");
      });
  };

  useEffect(() => {
    if (branchId || isDataChanged) {
      fetchEquipmentMaintenanceCost();
    }
  }, [branchId, isDataChanged]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="maintenance-card">
        <CardHeader
          avatar={
            <Box className="header-icon-container">
              <RupeeIcon />
            </Box>
          }
          // action={<IconButton><MoreVert /></IconButton>}
          title="Maintenance Costs Over Months"
        />
        <Box className="chart-box">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={maintenanceCostData}
              margin={{ top: 10, right: 30, left: -5, bottom: -14 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                type="category"
                scale="point"
                interval={isSmallScreen ? 1 : 0}
                tick={{
                  fontSize: 10,
                  textAnchor: isSmallScreen ? "end" : "middle",
                }}
              />
              <YAxis
                domain={[1000, 6000]}
                ticks={[1000, 2000, 3000, 4000, 5000, 6000]}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `₹${v}`}
                tick={{ fontSize: 10 }}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "#26a69a",
                  strokeWidth: 1,
                  strokeDasharray: "3 3",
                }}
              />
              <Line
                type="monotone"
                dataKey="totalCost"
                stroke="#26a69a"
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                activeDot={{
                  r: 6,
                  stroke: "#26a69a",
                  fill: "#fff",
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Card>
    </>
  );
};

export default MaintenanceCostsChart;
