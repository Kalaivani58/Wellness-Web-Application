import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl,
  Button,
  SelectChangeEvent,
} from "@mui/material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import "./SurveyTrendCard.scss";
import treand from "../../../../../../../src/assets/media/gif/treand.gif";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import dayjs from "dayjs";

interface SurveyTrendCardProps {
  branchId: number | null;
}

interface SurveyTrendData {
  name: string;
  value: number;
}

// const dailyData = [
//   { name: "12 AM", value: 10 },
//   { name: "3 AM", value: 15 },
//   { name: "6 AM", value: 45 },
//   { name: "9 AM", value: 110 },
//   { name: "12 PM", value: 150 },
//   { name: "3 PM", value: 135 },
//   { name: "6 PM", value: 90 },
//   { name: "9 PM", value: 50 },
// ];

// const weeklyData = [
//   { name: "Week 1", value: 120 },
//   { name: "Week 2", value: 380 },
//   { name: "Week 3", value: 280 },
//   { name: "Week 4", value: 220 },
//   { name: "Week 5", value: 350 },
// ];

// const monthlyData = [
//   { name: "Jan", value: 400 },
//   { name: "Feb", value: 300 },
//   { name: "Mar", value: 500 },
//   { name: "Apr", value: 450 },
//   { name: "May", value: 500 },
//   { name: "Jun", value: 400 },
//   { name: "Jul", value: 100 },
//   { name: "Aug", value: 450 },
//   { name: "Sep", value: 150 },
//   { name: "Oct", value: 200 },
//   { name: "Nov", value: 380 },
//   { name: "Dec", value: 300 },
// ];

const SurveyTrendCard: React.FC<SurveyTrendCardProps> = ({ branchId }) => {
  const [timeRange, setTimeRange] = useState("W");
  const [surveyTrendData, setSurveyTrendData] = useState<SurveyTrendData[]>([]);
  const [surveys, setSurveys] = useState<{ id: number; title: string }[]>([]);
  const [selectedSurvey, setSelectedSurvey] = useState<{
    id: number;
    title: string;
  } | null>(null);
  const [category, setCategory] = useState("");
  const [surveyCategories, setSurveyCategories] = useState<string[]>([]);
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

  // const { data, width } = useMemo(() => {
  //   switch (timeRange) {
  //     case "D":
  //       return { data: surveyTrendData, width: 1500 };
  //     case "W":
  //       return { data: surveyTrendData, width: 2000 };
  //     case "M":
  //     default:
  //       return { data: surveyTrendData, width: 1500 };
  //   }
  // }, [timeRange]);

  const chartColors = useMemo(() => {
    return category === "customer"
      ? {
          stroke: "#3A86FF",
          gradientStart: "rgba(58, 134, 255, 0.6)",
          gradientEnd: "rgba(58, 134, 255, 0)",
        }
      : {
          stroke: "#39D2FF",
          gradientStart: "rgba(57, 210, 255, 0.6)",
          gradientEnd: "rgba(57, 210, 255, 0)",
        };
  }, [category]);

  const yAxisProps = {
    axisLine: false,
    tickLine: false,
    tick: { fill: "#64748b", fontSize: 12 },
    domain: [0, 500],
    ticks: [0, 100, 200, 300, 400, 500],
  };

  const fetchSurveyForms = () => {
    if (!branchId) return;

    apiGet(`${API.GET_ACTIVE_SURVEYS_API}?branchId=${branchId}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const forms = (
            Array.isArray(response?.data) ? response.data : []
          ).map((form: any) => ({
            id: form.id,
            title: form.title,
          }));
          setSurveys(forms);
        } else {
          showAlert(message || "Failed to fetch survey forms", "error");
          setSurveys([]);
        }
      })
      .catch(() => {
        setSurveys([]);
        showAlert("Error occurred while fetching survey forms", "error");
      });
  };

  const fetchSurveyCategories = () => {
    apiGet(API.GET_SURVEY_CATEGORIES_API)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setSurveyCategories(response?.data || []);
          if (response?.data.length > 0) {
            setCategory(response?.data[0]);
          }
        } else {
          setSurveyCategories([]);
          showAlert(message || "Failed to fetch survey categories", "error");
        }
      })
      .catch(() => {
        setSurveyCategories([]);
        showAlert("Error occurred while fetching survey categories", "error");
      });
  };

  const fetchSurveyTrend = () => {
    const params = {
      branchId: branchId,
      surveyId: selectedSurvey?.id,
      category: category,
      timeRange: timeRange,
    };

    const queryString = Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");

    apiGet(`${API.GET_SURVEY_TREND_API}?${queryString}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const dataArray = response?.data?.data || [];
          setSurveyTrendData(dataArray);
        } else {
          console.error(message || "Failed to fetch survey trend data");
          setSurveyTrendData([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching survey trend:", error);
        setSurveyTrendData([]);
      });
  };

  useEffect(() => {
    fetchSurveyForms();
    fetchSurveyCategories();
  }, [branchId]);

  useEffect(() => {
    if (category !== "") fetchSurveyTrend();
  }, [branchId, timeRange, selectedSurvey, category]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="survey-trend-card">
        <CardContent>
          <Box className="survey-trend-card-header">
            <Box className="survey-trend-card-title-container">
              <Box className="survey-trend-card-icon-wrapper">
                <Box className="survey-trend-icon-container-action">
                  <img
                    src={treand}
                    alt="midnight icon"
                    className="gif-icon-action"
                  />
                </Box>
              </Box>
              <Typography variant="h6" className="survey-trend-card-title">
                Survey Trend
              </Typography>
            </Box>
          </Box>

          <Box className="survey-trend-card-controls">
            <Box className="survey-trend-time-range-toggle-container">
              <Button
                className={`survey-trend-time-range-button ${
                  timeRange === "D" ? "active" : ""
                }`}
                onClick={() => setTimeRange("D")}
              >
                D
              </Button>
              <Button
                className={`survey-trend-time-range-button ${
                  timeRange === "W" ? "active" : ""
                }`}
                onClick={() => setTimeRange("W")}
              >
                W
              </Button>
              <Button
                className={`survey-trend-time-range-button ${
                  timeRange === "M" ? "active" : ""
                }`}
                onClick={() => setTimeRange("M")}
              >
                M
              </Button>
            </Box>

            <Box className="survey-trend-filters-container">
              <FormControl size="small" className="survey-trend-filter-select">
                <Select
                  value={selectedSurvey?.id || ""}
                  onChange={(e: SelectChangeEvent<number>) => {
                    const surveyId = Number(e.target.value);
                    const survey =
                      surveys.find((s) => s.id === surveyId) || null;
                    setSelectedSurvey(survey);
                  }}
                  displayEmpty
                >
                  <MenuItem value="" disabled>
                    Select Survey
                  </MenuItem>
                  {surveys.map((survey) => (
                    <MenuItem key={survey.id} value={survey.id}>
                      {survey.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" className="survey-trend-filter-select">
                <Select
                  value={category}
                  onChange={(e: SelectChangeEvent) =>
                    setCategory(e.target.value)
                  }
                >
                  {surveyCategories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          <Box className="survey-trend-chart-body-wrapper">
            <Box className="survey-trend-y-axis-container">
              <AreaChart
                width={45}
                height={210}
                data={surveyTrendData}
                margin={{ top: 10, right: 0, left: -10, bottom: 20 }}
              >
                <YAxis {...yAxisProps} />
                <XAxis dataKey="name" hide={true} />
              </AreaChart>
            </Box>

            <Box className="survey-trend-scrollable-chart-container">
              <ResponsiveContainer
                width={
                  timeRange === "D" ? 1500 : timeRange === "W" ? 1000 : 1500
                }
                height={210}
              >
                <AreaChart
                  data={surveyTrendData}
                  margin={{ top: 10, right: 20, left: 19, bottom: -13 }}
                >
                  <defs>
                    <linearGradient
                      id="chartGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={chartColors.gradientStart}
                        stopOpacity={0.8}
                      />
                      <stop
                        offset="95%"
                        stopColor={chartColors.gradientEnd}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    interval={0}
                  />
                  <YAxis {...yAxisProps} hide={true} />
                  <Tooltip wrapperClassName="survey-trend-tooltip-wrapper" />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={chartColors.stroke}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#chartGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </>
  );
};

export default SurveyTrendCard;
