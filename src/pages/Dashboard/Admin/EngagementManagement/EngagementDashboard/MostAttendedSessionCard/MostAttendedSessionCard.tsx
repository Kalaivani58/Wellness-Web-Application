import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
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
} from 'recharts';
import './MostAttendedSessionCard.scss';
import Attended from '../../../../../../assets/media/gif/Attended.gif';


const data = [
    { name: 'Yoga', value: 390 },
    { name: 'Cricket Match', value: 200 },
    { name: 'Mindfulness', value: 60 },
    { name: 'Seminar', value: 320 },
    { name: 'Workshop', value: 150 },
    { name: 'Team Lunch', value: 450 },
];


const RoundedBar = (props: any) => {
  const { fill, x, y, width, height } = props;
  const radius = 8; 

  const path = `M${x},${y}h${width - radius}a${radius},${radius},0,0,1,${radius},${radius}v${
    height - 2 * radius
  }a${radius},${radius},0,0,1,-${radius},${radius}h-${width - radius}Z`;

  return <path d={path} fill={fill} />;
};

const MostAttendedSessionCard:React.FC = () => {

  const xAxisDomain = [0, 600];
  const xAxisTicks = [0, 100, 200, 300, 400, 500, 600];

  return (
    <Card className="most-attended-card-session">
      <CardContent className="card-content-session">
        <Box className="card-header-session">
          <Box className="card-title-container-session">
            <Box className="icon-Attended-action">
              <img src={Attended} alt="Attended icon" className="gif-Attended-action" />
            </Box>
            <Typography variant="h6" className="card-title-session">
              Most Attended Session
            </Typography>
          </Box>
          <Box className="card-controls-session">
            {/* <IconButton size="small" className="more-button-session">
              <MoreVert />
            </IconButton> */}
          </Box>
        </Box>

        <Box className="chart-layout-container-session">
          <Box className="chart-scroll-container-session">
            <Box className="chart-wrapper-session" style={{ height: `${data.length * 40}px` }}> 
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid vertical={true} horizontal={false} strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis type="number" domain={xAxisDomain} ticks={xAxisTicks} hide={true} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={85} 
                    tick={{ fill: '#333', fontSize: 12 }} 
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(238, 238, 238, 0.6)' }}
                    labelStyle={{ fontWeight: 'bold' }}
                  />
                  <Bar dataKey="value" fill="#a78bfa" shape={<RoundedBar />} barSize={18} /> 
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

  
          <Box className="fixed-x-axis-container-session">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 85, bottom: 0 }}> 
                <CartesianGrid vertical={true} horizontal={false} strokeDasharray="3 3" stroke="#e0e0e0" />
                <YAxis type="category" dataKey="name" hide={true} />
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

export default MostAttendedSessionCard;
