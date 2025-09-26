import React, { useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import './TaskTrendOverTime.scss';
import task from "../../../../../../../src/assets/media/gif/tasks.gif"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);
interface TaskTrendOverTimeProps {
  branchId: number;
}

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}/${month}/${day}`;
};

const TaskTrendOverTime: React.FC<TaskTrendOverTimeProps> = () => {
  const [feedback, setFeedback] = React.useState('Feedback');
  const [timeRange, setTimeRange] = React.useState('D');

  const handleChange = (event: any) => {
    setFeedback(event.target.value);
  };

  const chartData = useMemo(() => {
    const today = new Date();
    let labels: string[] = [];
    const createdData: number[] = [];
    const resolvedData: number[] = [];

    const generateRandomData = (count: number) => {
      for (let i = 0; i < count; i++) {
        createdData.push(Math.floor(Math.random() * 80) + 20);
        resolvedData.push(Math.floor(Math.random() * 70));
      }
    };

    switch (timeRange) {
      case 'W':
        { const currentDayOfWeek = today.getDay();
        const startDateOfWeek = new Date(today);
        startDateOfWeek.setDate(today.getDate() - currentDayOfWeek);
        labels = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(startDateOfWeek);
          d.setDate(startDateOfWeek.getDate() + i);
          return formatDate(d);
        });
        generateRandomData(7);
        break; }
      case 'M':
        labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
        generateRandomData(5);
        break;
      case 'D':
      default:
        labels = ['12am', '3am', '6am', '9am', '12pm', '3pm', '6pm', '9pm'];
        generateRandomData(8);
        break;
    }

    return {
      labels,
      datasets: [
        {
          label: 'Resolved',
          data: resolvedData,
          borderColor: '#00a9e0',
          backgroundColor: '#08a2d1ff',
          fill: true,
          tension: 0.1,
        },
        {
          label: 'Created',
          data: createdData,
          borderColor: '#FFB366',
          backgroundColor: 'rgba(255, 179, 102, 0.6)',
          fill: true,
          tension: 0.1,
        },
      ],
    };
  }, [timeRange]);

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        ticks: {
          maxRotation: 0,
          minRotation: 0,
        },
      },
      y: {
        beginAtZero: true,
        max: 100,
        border: {
          display: false,
        },
        ticks: {
          stepSize: 20,
          display: false, 
        },
        grid: {
          borderDash: [5, 5],
          drawTicks: false,
        },
      },
    },
    elements: {
      point: {
        radius: 0,
      },
    },
  };

  const yAxisLabels = [100, 80, 60, 40, 20, 0];

  return (
    <Card className="task-trend-card-over">
      <CardContent>
        <Box className="card-header-over">
          <Box className="card-title-section-over">
         <Box className="icon-container-action-over">
              <img src={task} alt="midnight icon" className="gif-icon-action" />
            </Box>

            <Typography variant="h6" component="div" className="card-title-over">
              Task Trend Over Time
            </Typography>
          </Box>
          <Box className="card-actions-over">
            <Box className="toggle-buttons-over">
              <button className={`toggle-button-over ${timeRange === 'D' ? 'active' : ''}`} onClick={() => setTimeRange('D')}>D</button>
              <button className={`toggle-button-over ${timeRange === 'W' ? 'active' : ''}`} onClick={() => setTimeRange('W')}>W</button>
              <button className={`toggle-button-over ${timeRange === 'M' ? 'active' : ''}`} onClick={() => setTimeRange('M')}>M</button>
            </Box>
            {/* <IconButton size="small" className='more-button-action'>
              <MoreVertIcon />
            </IconButton> */}
          </Box>
        </Box>

        <Box className="card-subheader-over">
          <Typography color="text.secondary" className="total-tasks-over">
            Total Tasks : 200
          </Typography>
          <FormControl size="small" variant="outlined" className="feedback-dropdown-over">
            <Select
              value={feedback}
              onChange={handleChange}
              displayEmpty
              inputProps={{ 'aria-label': 'Without label' }}
            >
              <MenuItem value="Feedback">Feedback</MenuItem>
              <MenuItem value="Inventary">Inventary</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Box className="chart-layout-container">
          <Box className="y-axis-container-over">
            {yAxisLabels.map(label => (
              <Typography key={label} variant="body2" className="y-axis-label-over">
                {label}
              </Typography>
            ))}
          </Box>
          <Box className="chart-container-over">
            <Box className="chart-wrapper-over">
              <Line data={chartData} options={chartOptions} />
            </Box>
          </Box>
        </Box>


        <Box className="legend-container-over">
          <Box className="legend-item-over">
            <Box className="legend-color-over created" />
            <Typography variant="body2">Created</Typography>
          </Box>
          <Box className="legend-item-over">
            <Box className="legend-color-over resolved" />
            <Typography variant="body2">Resolved</Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TaskTrendOverTime;