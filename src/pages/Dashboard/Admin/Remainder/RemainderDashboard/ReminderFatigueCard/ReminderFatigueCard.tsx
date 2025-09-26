import  { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  
  Select,
  MenuItem,
  Box,
  FormControl,
} from '@mui/material';
// import { MoreVert } from '@mui/icons-material';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import './ReminderFatigueCard.scss';
import up from '../../../../../../assets/media/gif/up.gif';

interface RemainderFatigueCardProps{
  branchId : Number
}

const data = [
  { name: 'Ignored > 1', value: 390 },
  { name: 'Ignored > 3', value: 210 },
  { name: 'Ignored > 5', value: 60 },
  { name: 'Ignored > 7', value: 45 },
  { name: 'Ignored > 10', value: 30 },
  { name: 'Ignored > 12', value: 25 },
  { name: 'Ignored > 15', value: 55 },
  { name: 'Ignored > 20', value: 50 },
];

const RoundedBar = (props: any) => {
  const { fill, x, y, width, height } = props;
  const radius = 8;

  const path = `M${x},${y}h${width - radius}a${radius},${radius},0,0,1,${radius},${radius}v${
    height - 2 * radius
  }a${radius},${radius},0,0,1,-${radius},${radius}h-${width - radius}Z`;

  return <path d={path} fill={fill} />;
};

const ReminderFatigueCard:React.FC<RemainderFatigueCardProps> = () => {
  const [service, setService] = useState('all');

  const handleServiceChange = (event: any) => {
    setService(event.target.value);
  };

  const xAxisDomain = [0, 600];
  const xAxisTicks = [0, 100, 200, 300, 400, 500, 600];

  return (
    <Card className="reminder-fatigue-card-fatigue">
      <CardContent className="card-content-fatigue">
        <Box className="card-header-fatigue">
          <Box className="card-title-container-fatigue">
            <Box className="icon-container-fatigue">
              <img src={up} alt="Up Arrow" className="gif-icon-fatigue" />
            </Box>
            <Typography variant="h6" className="card-title-fatigue">
              Reminder Fatigue
            </Typography>
          </Box>
          <Box className="card-controls-fatigue">
            <FormControl variant="outlined" className="service-select-form-fatigue">
              <Select
                value={service}
                onChange={handleServiceChange}
                displayEmpty
                className="service-select-fatigue"
              >
                <MenuItem value="all">All Services</MenuItem>
                <MenuItem value="service1">Service 1</MenuItem>
                <MenuItem value="service2">Service 2</MenuItem>
              </Select>
            </FormControl>
            {/* <IconButton size="small" className="more-button-fatigue">
              <MoreVert />
            </IconButton> */}
          </Box>
        </Box>

        <Box className="chart-layout-container-fatigue">
          <Box className="chart-scroll-container-fatigue">
            <Box className="chart-wrapper-fatigue" style={{ height: `${data.length * 40}px` }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid horizontal={false} stroke="#cccccc" strokeWidth={0.5} />
                  <XAxis type="number" domain={xAxisDomain} ticks={xAxisTicks} hide={true} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={85}
                    tick={{ fill: '#555', fontSize: 13 }}
                  />
                  <Tooltip cursor={{ fill: 'rgba(238, 238, 238, 0.5)' }} />
                  <Bar dataKey="value" fill="#6366F1" shape={<RoundedBar />} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          <Box className="fixed-x-axis-container-fatigue">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 95, bottom: 0 }}>
                <YAxis type="category" dataKey="name" hide={true} />
                <ReferenceLine x={0} stroke="#888888" strokeWidth={1.5} />
                <XAxis
                  type="number"
                  domain={xAxisDomain}
                  ticks={xAxisTicks}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#888', fontSize: 12 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ReminderFatigueCard;