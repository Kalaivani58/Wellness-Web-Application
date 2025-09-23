import React, { useEffect, useState } from "react";
import { Card, CardHeader, Box, Typography } from "@mui/material";
import { MoreVert, Star } from "@mui/icons-material";
import "./EquipmentRatingsCard.scss";
import Equipment from "../../../../../../../assets/media/gif/Equipment.gif";
import { apiGet } from "../../../../../../../services/ApiServices";
import * as API from "../../../../../../../constants/api";
import CustomAlert from "../../../../../../../components/Alert/CustomAlert";

interface EquipmentRatingsCardProps {
  branchId: number | null;
  isDataChanged: boolean;
  setIsDataChanged: React.Dispatch<React.SetStateAction<boolean>>;
}

interface EquipmentChartData {
  name: string;
  range: [number, number];
}

const EquipmentRatingsCard: React.FC<EquipmentRatingsCardProps> = ({
  branchId,isDataChanged, setIsDataChanged
}) => {
  const [equipmentData, setEquipmentData] = useState<EquipmentChartData[]>([]);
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
  const yAxisLabels = [5, 4, 3, 2, 1, 0];

  const fetchRatingsOverview = () => {
    const url = `${API.GET_EQUIPMENT_RATINGS_API}?branchId=${branchId}`;

    apiGet(url)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const ratingsList = response?.data?.ratings || [];
          const chartData = ratingsList.map((item: any) => ({
            name: item.equipmentName,
            avg: [item.avgRating - 0.2, item.avgRating + 0.2],
          }));
          setEquipmentData(chartData);
          setIsDataChanged(false);
        } else {
          setEquipmentData([]);
          showAlert(message || "Failed to fetch ratings overview.", "error");
        }
      })
      .catch(() => {
        setEquipmentData([]);
        showAlert(
          "Error fetching ratings overview. Please try again.",
          "error"
        );
      });
  };

  useEffect(() => {
    if (branchId || isDataChanged){
      fetchRatingsOverview();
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
      <Card className="ratings-card">
        <CardHeader
          avatar={
            <Box className="icon-Equipment-action">
              <img
                src={Equipment}
                alt="Equipment icon"
                className="gif-Equipment-action"
              />
            </Box>
          }
          // action={
          //   <IconButton aria-label="settings">
          //     <MoreVert />
          //   </IconButton>
          // }
          title="Equipment Ratings Overview"
          titleTypographyProps={{ variant: "h6", component: "h2" }}
        />

        <Box className="chart-body-wrapper">
          <Box className="y-axis-and-grid-container">
            {yAxisLabels.map((label) => (
              <Box key={label} className="y-axis-label-item">
                <Typography variant="body2" className="y-axis-label-text">
                  {label}
                </Typography>
                <Star className="y-axis-star-icon" />
                <Box className="grid-line" />
              </Box>
            ))}
          </Box>

          <Box className="scrollable-chart-container">
            <Box
              className="chart-and-x-axis-wrapper"
              style={{ width: `${equipmentData.length * 7}rem` }} // Set a dynamic width
            >
              <Box className="chart-area">
                {equipmentData.map((item, index) => {
                  const [start, end] = item.range;
                  const height = ((end - start) / 5) * 100;
                  const bottom = (start / 5) * 100;

                  return (
                    <Box key={index} className="bar-wrapper">
                      <Box className="bar-line"></Box>
                      <Box
                        className="bar"
                        style={{
                          height: `${height}%`,
                          bottom: `${bottom}%`,
                        }}
                      ></Box>
                    </Box>
                  );
                })}
              </Box>

              <Box className="x-axis">
                {equipmentData.map((item, index) => (
                  <Typography
                    key={index}
                    variant="body2"
                    className="x-axis-label"
                  >
                    {item.name}
                  </Typography>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Card>
    </>
  );
};

export default EquipmentRatingsCard;
