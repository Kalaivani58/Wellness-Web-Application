import React, { useState, useEffect } from "react";
import { Card, CardHeader, Box } from "@mui/material";
// import { MoreVert } from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./EquipmentConditionStatus.scss";
import Condition from "../../../../../../../assets/media/gif/Condition.gif";
import { apiGet } from "../../../../../../../services/ApiServices";
import * as API from "../../../../../../../constants/api";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";

interface EquipmentConditionStatusProps {
  branchId: number | null;
  isDataChanged: boolean;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

interface EquipmentConditionStatus {
  equipmentName: string;
  Active: number;
  ReplacementRequired: number;
  Maintenance: number;
  NotFound: number;
  Decommissioned: number;
}

// const conditionData = [
//   {
//     name: "Treadmill Pro",
//     "Good condition": 16,
//     "Needs Maintenance": 18,
//     "Replacement Required": 18,
//     "Item Not Found": 18,
//     Decommissioned: 9,
//   },
//   {
//     name: "Dumbbell Set",
//     "Good condition": 16,
//     "Needs Maintenance": 18,
//     "Replacement Required": 18,
//     "Item Not Found": 18,
//     Decommissioned: 9,
//   },
//   {
//     name: "Yoga Mats",
//     "Good condition": 16,
//     "Needs Maintenance": 18,
//     "Replacement Required": 18,
//     "Item Not Found": 18,
//     Decommissioned: 9,
//   },
//   {
//     name: "Rowing Machine",
//     "Good condition": 12,
//     "Needs Maintenance": 8,
//     "Replacement Required": 5,
//     "Item Not Found": 2,
//     Decommissioned: 1,
//   },
//   {
//     name: "Stationary Bike",
//     "Good condition": 20,
//     "Needs Maintenance": 5,
//     "Replacement Required": 3,
//     "Item Not Found": 1,
//     Decommissioned: 0,
//   },
//   {
//     name: "Leg Press",
//     "Good condition": 8,
//     "Needs Maintenance": 10,
//     "Replacement Required": 7,
//     "Item Not Found": 3,
//     Decommissioned: 2,
//   },
// ];

const PowerIcon = () => (
  <Box className="icon-Condition-action">
    <img
      src={Condition}
      alt="Condition icon"
      className="gif-Condition-action"
    />
  </Box>
);

const EquipmentConditionStatus: React.FC<EquipmentConditionStatusProps> = ({
  branchId,
  isDataChanged,
  setIsDataChanged,
}) => {
  const [equipmentStatus, setEquipmentStatus] = useState<
    EquipmentConditionStatus[]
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

  const yAxisDomain = [0, 25];
  const yAxisTicks = [0, 5, 10, 15, 20, 25];

  const fetchEquipmentStatus = () => {
    if (!branchId) return;

    apiGet(`${API.GET_EQUIPMENT_CONDITION_STATUS_API}?branchId=${branchId}`)
      .then((res) => {
        if (res?.status?.code === 1000 && res?.data?.conditionStatus) {
          setEquipmentStatus(res.data.conditionStatus);
          setIsDataChanged(false);
        } else {
          setEquipmentStatus([]);
          showAlert(
            res?.status?.message || "Failed to fetch equipment status",
            "error"
          );
        }
      })
      .catch(() => {
        setEquipmentStatus([]);
        showAlert(
          "Error fetching equipment status. Please try again later.",
          "error"
        );
      });
  };

  useEffect(() => {
    if (branchId || isDataChanged) {
      fetchEquipmentStatus();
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
      <Card className="condition-status-card">
        <CardHeader
          avatar={
            <Box className="header-icon-container-condition">
              <PowerIcon />
            </Box>
          }
          // action={<IconButton aria-label="settings"><MoreVert /></IconButton>}
          title="Equipment Condition Status"
          titleTypographyProps={{ variant: "h6", component: "h2" }}
        />
        <Box className="chart-layout-container">
          <Box className="y-axis-container">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={equipmentStatus}
                margin={{ top: 10, right: 0, left: -20, bottom: 25 }}
              >
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  domain={yAxisDomain}
                  ticks={yAxisTicks}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
          <Box className="chart-scroll-container">
            <Box className="chart-wrapper">
              <ResponsiveContainer width="300%" height={250}>
                <BarChart
                  data={equipmentStatus}
                  margin={{ top: 10, right: -10, left: 0, bottom: -5 }}
                  barGap={10}
                  barCategoryGap="20%"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="equipmentName"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    domain={yAxisDomain}
                    ticks={yAxisTicks}
                    hide={true}
                  />
                  <Tooltip cursor={{ fill: "transparent" }} />
                  <Bar
                    dataKey="Active"
                    fill="#81c784"
                    radius={[4, 4, 0, 0]}
                    background={{ fill: "#f0f0f0", radius: 4 }}
                  />

                  <Bar
                    dataKey="Maintenance"
                    fill="#ffd54f"
                    radius={[4, 4, 0, 0]}
                    background={{ fill: "#f0f0f0", radius: 4 }}
                  />
                  <Bar
                    dataKey="ReplacementRequired"
                    fill="#ffb74d"
                    radius={[4, 4, 0, 0]}
                    background={{ fill: "#f0f0f0", radius: 4 }}
                  />
                  <Bar
                    dataKey="NotFound"
                    fill="#e0e0e0"
                    radius={[4, 4, 0, 0]}
                    background={{ fill: "#f0f0f0", radius: 4 }}
                  />
                  <Bar
                    dataKey="Decommissioned"
                    fill="#ff4f4fff"
                    radius={[4, 4, 0, 0]}
                    background={{ fill: "#f0f0f0", radius: 4 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
        <Box className="custom-legend-wrapper">
          <Box className="legend-item">
            <span
              className="legend-icon"
              style={{ backgroundColor: "#81c784" }}
            ></span>
            Active
          </Box>
          <Box className="legend-item">
            <span
              className="legend-icon"
              style={{ backgroundColor: "#ffd54f" }}
            ></span>
            Maintenancce
          </Box>
          <Box className="legend-item">
            <span
              className="legend-icon"
              style={{ backgroundColor: "#ffb74d" }}
            ></span>
            Replacement Required
          </Box>
          <Box className="legend-item">
            <span
              className="legend-icon"
              style={{ backgroundColor: "#e0e0e0" }}
            ></span>
            Not Found
          </Box>
          <Box className="legend-item">
            <span
              className="legend-icon"
              style={{ backgroundColor: "#ff4f4fff" }}
            ></span>
            Decommissioned
          </Box>
        </Box>
      </Card>
    </>
  );
};

export default EquipmentConditionStatus;
