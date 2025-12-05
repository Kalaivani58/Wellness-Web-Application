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
import { Send as SendIcon, People as PeopleIcon } from "@mui/icons-material";
import "./SurveyOverviewCard.scss";
import surveyover from "../../../../../../../src/assets/media/gif/surveyover.gif";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import dayjs from "dayjs";

interface SurveyOverviewCardProps {
  branchId: number | null;
}

interface SurveyOverviewData {
  total_requested: number;
  total_responses: number;
  response_rate: number;
}

type CircularProgressBarProps = {
  percentage: number;
  color: string;
};

const CircularProgressBar = ({
  percentage,
  color,
}: CircularProgressBarProps) => {
  const size = 130;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = center - strokeWidth / 2;
  const innerRadius = radius - strokeWidth / 2 - 4;
  const arcAngle = 270;
  const startAngle = -225;

  const angleToCoords = (angle: number, r: number) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  };

  const mainArcEndAngle = startAngle + arcAngle;
  const mainArcStart = angleToCoords(startAngle, radius);
  const mainArcEnd = angleToCoords(mainArcEndAngle, radius);
  const largeArcFlag = arcAngle <= 180 ? "0" : "1";
  const mainPath = `M ${mainArcStart.x} ${mainArcStart.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${mainArcEnd.x} ${mainArcEnd.y}`;

  const innerArcStart = angleToCoords(startAngle, innerRadius);
  const innerArcEnd = angleToCoords(mainArcEndAngle, innerRadius);
  const innerDashedPath = `M ${innerArcStart.x} ${innerArcStart.y} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${innerArcEnd.x} ${innerArcEnd.y}`;

  const circumference = 2 * Math.PI * radius * (arcAngle / 360);
  const progressValue = (percentage / 100) * circumference;
  const progressDashArray = `${progressValue} ${circumference}`;

  const progressAngle = startAngle + (percentage / 100) * arcAngle;
  const indicatorPos = angleToCoords(progressAngle, radius);

  return (
    <Box className="progress-wrapper-sv">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <path
          d={mainPath}
          fill="none"
          stroke="#e6e6e6"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        <path
          d={mainPath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={progressDashArray}
        />
        <path
          d={innerDashedPath}
          fill="none"
          stroke="#a0a0a0"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        <circle cx={innerArcStart.x} cy={innerArcStart.y} r="4" fill={color} />
        <circle cx={innerArcEnd.x} cy={innerArcEnd.y} r="4" fill={color} />
        <circle cx={indicatorPos.x} cy={indicatorPos.y} r="4" fill="#000" />
        <text
          x="50%"
          y="42%"
          textAnchor="middle"
          dy=".3em"
          className="progress-label-sv"
        >
          Survey
        </text>
        <text
          x="50%"
          y="55%"
          textAnchor="middle"
          dy=".3em"
          className="progress-label-sv"
        >
          Response Rate
        </text>
        <text
          x="50%"
          y="75%"
          textAnchor="middle"
          dy=".3em"
          className="progress-percentage-sv"
        >{`${Math.round(percentage)}%`}</text>
      </svg>
    </Box>
  );
};

const SurveyOverviewCard: React.FC<SurveyOverviewCardProps> = ({
  branchId,
}) => {
  const [overviewData, setOverviewData] = useState<SurveyOverviewData>({
    total_requested: 0,
    total_responses: 0,
    response_rate: 0,
  });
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

  const progressBarColor = category === "customer" ? "#3A86FF" : "#39D2FF";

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

          const rawData = response?.data || [];
          const categories = rawData.map((item: any) => {
       
            if (typeof item === 'string') return item;
          
            if (typeof item === 'object' && item !== null) {
              return String(item.label || item.value || '');
            }
            
            return String(item);
          }).filter((cat: string) => cat !== ''); 

          setSurveyCategories(categories);
          if (categories.length > 0) {
            setCategory(categories[0]);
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

  const fetchSurveyOverview = () => {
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

    apiGet(`${API.GET_SURVEY_OVERVIEW_API}?${queryString}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        if (statusCode === 1000) {
          setOverviewData(
            response.data || {
              total_requested: 0,
              total_responses: 0,
              response_rate: 0,
            }
          );
        } else if (statusCode === 4002) {
          setOverviewData({
            total_requested: 0,
            total_responses: 0,
            response_rate: 0,
          });
          return;
        } else {
          setOverviewData({
            total_requested: 0,
            total_responses: 0,
            response_rate: 0,
          });

          showAlert(
            response?.status?.message || "Failed to fetch overview",
            "error"
          );
        }
      })
      .catch(() => {
        setOverviewData({
          total_requested: 0,
          total_responses: 0,
          response_rate: 0,
        });

        showAlert("Error fetching survey overview:", "error");
      });
  };

  useEffect(() => {

    if (category !== "" && selectedSurvey?.id) {
        fetchSurveyOverview();
    }
  }, [branchId, category, selectedSurvey]);

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card className="survey-card-sv">
        <CardContent className="survey-card-content-sv">
          <Box className="card-header-sv">
            <Box className="header-top-sv">
              <Box className="header-title-sv">
                <Box className="icon-container-action-sv">
                  <img
                    src={surveyover}
                    alt="midnight icon"
                    className="gif-icon-action"
                  />
                </Box>
                <Typography variant="h6">Survey Overview</Typography>
              </Box>
            </Box>

            <Box className="filter-section-sv">
              <FormControl size="small" className="select-input-sv">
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

              <FormControl size="small" className="select-input-sv">
                <Select
                  value={category}
                  onChange={(e: SelectChangeEvent) =>
                    setCategory(e.target.value)
                  }
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) {
                      return <span style={{ opacity: 0.6 }}>Select Category</span>;
                    }
                    return String(selected);
                  }}
                >
                  {surveyCategories.map((cat, index) => (
                    <MenuItem key={`${cat}-${index}`} value={cat}>
                      {String(cat)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          <Box className="card-body-sv">
            <Box className="left-column-sv">
              <Box className="stats-section-sv">
                <Box className="stat-item-sv">
                  <SendIcon className="stat-icon-sv" />
                  <Box className="stat-text-sv">
                    <Typography variant="body2">
                      Total Survey Requested
                    </Typography>

                    <Typography variant="h6">
                      {overviewData.total_requested}
                    </Typography>
                  </Box>
                </Box>
                <Box className="stat-item-sv">
                  <PeopleIcon className="stat-icon-sv received-sv" />
                  <Box className="stat-text-sv">
                    <Typography variant="body2">
                      Total Survey Received
                    </Typography>

                    <Typography variant="h6">
                      {overviewData.total_responses}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box className="right-column-sv">
              <Box className="progress-container-sv">
                <CircularProgressBar
                  percentage={overviewData.response_rate}
                  color={progressBarColor}
                />
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </>
  );
};

export default SurveyOverviewCard;