import  { useState, useMemo } from 'react';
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
} from '@mui/material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import './SurveyTrendCard.scss';
import treand from "../../../../../../../src/assets/media/gif/treand.gif"


interface SurveyTrendCardProps{
 branchId:Number
}

const dailyData = [
  { name: '12 AM', value: 10 }, { name: '3 AM', value: 15 }, { name: '6 AM', value: 45 },
  { name: '9 AM', value: 110 }, { name: '12 PM', value: 150 }, { name: '3 PM', value: 135 },
  { name: '6 PM', value: 90 }, { name: '9 PM', value: 50 },
];

const weeklyData = [
  { name: 'Week 1', value: 120 }, { name: 'Week 2', value: 380 }, { name: 'Week 3', value: 280 },
  { name: 'Week 4', value: 220 }, { name: 'Week 5', value: 350 },
];

const monthlyData = [
  { name: 'Jan', value: 400 }, { name: 'Feb', value: 300 }, { name: 'Mar', value: 500 },
  { name: 'Apr', value: 450 }, { name: 'May', value: 500 }, { name: 'Jun', value: 400 },
  { name: 'Jul', value: 100 }, { name: 'Aug', value: 450 }, { name: 'Sep', value: 150 },
  { name: 'Oct', value: 200 }, { name: 'Nov', value: 380 }, { name: 'Dec', value: 300 },
];

const SurveyTrendCard:React.FC<SurveyTrendCardProps> = () => {
  const [timeRange, setTimeRange] = useState('W');
  const [surveyName, setSurveyName] = useState('membership');
  const [category, setCategory] = useState('customer');

  const { data, width } = useMemo(() => {
    switch (timeRange) {
      case 'D':
        return { data: dailyData, width: 500 };
      case 'W':
        return { data: weeklyData, width: 500 };
      case 'M':
      default:
        return { data: monthlyData, width: 800 };
    }
  }, [timeRange]);

  const chartColors = useMemo(() => {
    return category === 'customer'
      ? {
          stroke: '#3A86FF',
          gradientStart: 'rgba(58, 134, 255, 0.6)',
          gradientEnd: 'rgba(58, 134, 255, 0)',
        }
      : {
          stroke: '#39D2FF',
          gradientStart: 'rgba(57, 210, 255, 0.6)',
          gradientEnd: 'rgba(57, 210, 255, 0)',
        };
  }, [category]);

  const yAxisProps = {
    axisLine: false,
    tickLine: false,
    tick: { fill: '#64748b', fontSize: 12 },
    domain: [0, 500],
    ticks: [0, 100, 200, 300, 400, 500],
  };

  return (
    <Card className="survey-trend-card">
      <CardContent>
        <Box className="survey-trend-card-header">
          <Box className="survey-trend-card-title-container">
            <Box className="survey-trend-card-icon-wrapper">
             <Box className="survey-trend-icon-container-action">
              <img src={treand} alt="midnight icon" className="gif-icon-action" />
            </Box>
            </Box>
            <Typography variant="h6" className="survey-trend-card-title">Survey Trend</Typography>
          </Box>
        </Box>

        <Box className="survey-trend-card-controls">
          <Box className="survey-trend-time-range-toggle-container">
            <Button className={`survey-trend-time-range-button ${timeRange === 'D' ? 'active' : ''}`} onClick={() => setTimeRange('D')}>D</Button>
            <Button className={`survey-trend-time-range-button ${timeRange === 'W' ? 'active' : ''}`} onClick={() => setTimeRange('W')}>W</Button>
            <Button className={`survey-trend-time-range-button ${timeRange === 'M' ? 'active' : ''}`} onClick={() => setTimeRange('M')}>M</Button>
          </Box>

          <Box className="survey-trend-filters-container">
            <FormControl size="small" className="survey-trend-filter-select">
              <Select value={surveyName} onChange={(e: SelectChangeEvent) => setSurveyName(e.target.value)}>
                <MenuItem value="membership">Membership</MenuItem>
                <MenuItem value="pt_session">PT Session</MenuItem>
                <MenuItem value="class">Class</MenuItem>
                <MenuItem value="campaign">Campaign</MenuItem>
                <MenuItem value="engagement_session">Engagement Session</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" className="survey-trend-filter-select">
              <Select value={category} onChange={(e: SelectChangeEvent) => setCategory(e.target.value)}>
                <MenuItem value="customer">Customer</MenuItem>
                <MenuItem value="employee">Employee</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <Box className="survey-trend-chart-body-wrapper">
          <Box className="survey-trend-y-axis-container">
            <AreaChart
              width={45}
              height={210}
              data={data}
              margin={{ top: 10, right: 0, left: -10, bottom: 20 }}
            >
              <YAxis {...yAxisProps} />
              <XAxis dataKey="name" hide={true} />
            </AreaChart>
          </Box>

          <Box className="survey-trend-scrollable-chart-container">
            <ResponsiveContainer width={width} height={210}>
              <AreaChart data={data} margin={{ top: 10, right: 20, left: 19, bottom: -13 }}>
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.gradientStart} stopOpacity={0.8} />
                    <stop offset="95%" stopColor={chartColors.gradientEnd} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} interval={0} />
                <YAxis {...yAxisProps} hide={true} />
                <Tooltip wrapperClassName="survey-trend-tooltip-wrapper" />
                <Area type="monotone" dataKey="value" stroke={chartColors.stroke} strokeWidth={2.5} fillOpacity={1} fill="url(#chartGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SurveyTrendCard;