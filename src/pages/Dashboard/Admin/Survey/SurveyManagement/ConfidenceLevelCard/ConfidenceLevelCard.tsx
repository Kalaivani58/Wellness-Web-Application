import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl,
  SelectChangeEvent,
} from "@mui/material";
// import { MoreVert } from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import "./ConfidenceLevelCard.scss";
import dayjs from "dayjs";
import confidence from "../../../../../../../src/assets/media/gif/confidence.gif";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";

interface TaskTrendOverTimeProps {
  branchId: number | null;
}

// const chartData = [
//   { name: "Low", value: 72, color: "#22c55e" },
//   { name: "Medium", value: 85, color: "#f59e0b" },
//   { name: "High", value: 95, color: "#ef4444" },
// ];

const ConfidenceLevelCard: React.FC<TaskTrendOverTimeProps> = ({
  branchId,
}) => {
  const [confidenceChartData, setConfidenceChartData] = useState<
    { name: string; value: number; color: string }[]
  >([]);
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

  useEffect(() => {
    fetchSurveyForms();
    fetchSurveyCategories();
  }, [branchId]);

  const fetchSurveyConfidenceDistribution = () => {
    const params = {
      branchId: branchId,
      surveyId: selectedSurvey?.id,
      category: category,
      month: dayjs().month() + 1,
    };
    const queryString = Object.entries(params)
      .filter(([_, v]) => v !== undefined && v !== null)
      .map(([key, value]) => `${key}=${value}`)
      .join("&");

    apiGet(`${API.GET_SURVEY_CONFIDENCE_DISTRIBUTION_API}?${queryString}`)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data = response?.data || { High: 0, Medium: 0, Low: 0 };

          const chartData = [
            { name: "Low", value: data.Low || 0, color: "#22c55e" },
            { name: "Medium", value: data.Medium || 0, color: "#f59e0b" },
            { name: "High", value: data.High || 0, color: "#ef4444" },
          ];

          setConfidenceChartData(chartData);
        } else {
          showAlert(
            message || "Failed to fetch confidence distribution",
            "error"
          );

          setConfidenceChartData([
            { name: "Low", value: 0, color: "#22c55e" },
            { name: "Medium", value: 0, color: "#f59e0b" },
            { name: "High", value: 0, color: "#ef4444" },
          ]);
        }
      })
      .catch(() => {
        showAlert(
          "Error occurred while fetching confidence distribution",
          "error"
        );

        setConfidenceChartData([
          { name: "Low", value: 0, color: "#22c55e" },
          { name: "Medium", value: 0, color: "#f59e0b" },
          { name: "High", value: 0, color: "#ef4444" },
        ]);
      });
  };

  useEffect(() => {
    if (category !== "") fetchSurveyConfidenceDistribution();
  }, [branchId, category, selectedSurvey]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="confidence-level-card">
        <CardContent>
          <Box className="confidence-card-header">
            <Box className="confidence-card-title-container">
              <Box className="confidence-card-icon-wrapper">
                <Box className="confidence-icon-container-action">
                  <img
                    src={confidence}
                    alt="midnight icon"
                    className="gif-icon-action"
                  />
                </Box>
              </Box>
              <Typography variant="h6" className="confidence-header-title">
                Confidence Level Distribution
              </Typography>
            </Box>
            {/* <IconButton size="small">
            <MoreVert />
          </IconButton> */}
          </Box>

          <Box className="confidence-card-controls">
            <FormControl size="small" className="confidence-filter-select">
              <Select
                value={selectedSurvey?.id || ""}
                onChange={(e: SelectChangeEvent<number>) => {
                  const surveyId = Number(e.target.value);
                  const survey = surveys.find((s) => s.id === surveyId) || null;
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

            <FormControl size="small" className="confidence-filter-select">
              <Select
                value={category}
                onChange={(e: SelectChangeEvent) => setCategory(e.target.value)}
              >
                {surveyCategories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box className="confidence-chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={confidenceChartData}
                layout="vertical"
                margin={{ top: 5, right: 10, left: -5, bottom: 0 }}
                barCategoryGap="30%"
              >
                <CartesianGrid stroke="#e2e8f0" horizontal={false} />

                <XAxis
                  type="number"
                  axisLine
                  tickLine
                  interval={0}
                  domain={[0, 100]}
                  ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}
                  tick={{ fill: "#64748b", fontSize: 11 }}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine
                  tick={{ fill: "#334155", fontSize: 13, fontWeight: 500 }}
                />

                <Tooltip
                  cursor={{ fill: "transparent" }}
                  contentStyle={{
                    borderRadius: "0.5rem",
                    boxShadow: "0 0.25rem 0.75rem rgba(0,0,0,0.1)",
                    border: "none",
                  }}
                />

                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {confidenceChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </>
  );
};

export default ConfidenceLevelCard;
