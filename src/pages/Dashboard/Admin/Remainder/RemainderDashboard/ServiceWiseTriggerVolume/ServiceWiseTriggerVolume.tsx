import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip
} from 'recharts';
import Box from '@mui/material/Box';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import Typography from '@mui/material/Typography';
import serviceTools from '../../../../../../assets/media/gif/service-tools.gif';
import './ServiceWiseTriggerVolume.scss';

interface ServiceWiseTriggerVolumeProps{
  branchId : Number
}
const chartData = [
  { name: 'Campaign', volume: 18 },
  { name: 'PT Session', volume: 8.5 },
  { name: 'Membership', volume: 7.5 },
  { name: 'Engagement Session', volume: 4.5 },
  { name: 'Feedback', volume: 12.5 },
  { name: 'PT Rental', volume: 3.5 },
  { name: 'Classes', volume: 6.0 },
  { name: 'Offers', volume: 15.0 },
  { name: 'Survey', volume: 11.0 },
  { name: 'Audit', volume: 11.0 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <Box className="custom-tooltip-swtv">
                <p className="label-swtv">{label}</p>
                <p className="intro-swtv">{`Volume: ${payload[0].value}`}</p>
            </Box>
        );
    }
    return null;
};

const ServiceWiseTriggerVolume: React.FC<ServiceWiseTriggerVolumeProps> = () => {
    const yAxisDomain = [0, 25];
    const yAxisTicks = [0, 5, 10, 15,20,25];

  return (
    <Box className="service-volume-card-service-volume">
      <Box className="card-header-service-volume">
        <Box className="header-left-service-volume">
          <Box className="header-icon-container-service-volume">
            <img src={serviceTools} alt="Service Tools" className="header-gif-service-volume" />
          </Box>
          <Typography variant="h6" className="card-title-service-volume">
            Service-wise Trigger Volume
          </Typography>
        </Box>
        {/* <Box className="more-button-service-volume">
          <MoreVertIcon />
        </Box> */}
      </Box>
      <Box className="chart-content-service-volume">
        <Box className="chart-layout-container">
          <Box className="y-axis-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 0, left: -10, bottom: 45 }}>
                <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: '0.75rem', fill: '#666' }}
                    domain={yAxisDomain}
                    ticks={yAxisTicks}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
          <Box className="chart-scroll-container">
            <Box className="chart-wrapper">
              <ResponsiveContainer width="150%" height="100%">
                <BarChart
                    data={chartData}
                    margin={{ top: 20, right: 5, left: 5, bottom: 5 }}
                    barCategoryGap="40%"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                  <ReferenceLine y={0} stroke="#888888" strokeWidth={1.5} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    interval={0}
                    tickLine={false}
                    tick={{ transform: 'translate(0, 10)', fontSize: '0.75rem', fill: '#666' }}
                    dy={5}
                  />
                  <YAxis domain={yAxisDomain} ticks={yAxisTicks} hide={true}/>
                  <Tooltip cursor={false} content={<CustomTooltip />} />
                  <Bar dataKey="volume" fill="#8c73e1" barSize={15} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ServiceWiseTriggerVolume;