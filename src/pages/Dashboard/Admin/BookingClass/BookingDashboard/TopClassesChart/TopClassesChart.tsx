import { Card, CardHeader, Box, Typography, CardContent } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine, Tooltip } from 'recharts';
import './TopClassesChart.scss';
import booknow from '../../../../../../assets/media/gif/booknow.gif';

const chartData = [
  { name: 'CrossFit', bookings: 1450 },
  { name: 'Zumba', bookings: 1600 },
  { name: 'Yoga', bookings: 1800 },
  { name: 'Pilates Basics', bookings: 2000 },
  { name: 'HIIT Express', bookings: 2500 },
  { name: 'Spin Class', bookings: 2200 },
  { name: 'Body Pump', bookings: 1950 },
  { name: 'Aqua Aerobics', bookings: 1300 },
];

const TopClassesIcon = () => (
  <Box className="icon-booknow-action">
    <img src={booknow} alt="booknow icon" className="gif-booknow-action" />
  </Box>
);

const DiamondBarShape = (props: any) => {
  const { x, y, width, height } = props;
  const barColor = '#9ca3af';
  const diamondColor = '#38bdf8';

  if (width <= 0) return null;

  const diamondSize = height * 1.2;
  const barRadius = height / 2;
  const centerY = y + height / 2;
  const endX = x + width;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={barColor}
        rx={barRadius}
        ry={barRadius}
      />
      <rect
        x={endX - diamondSize / 2}
        y={centerY - diamondSize / 2}
        width={diamondSize}
        height={diamondSize}
        fill={diamondColor}
        rx={2}
        ry={2}
        transform={`rotate(45 ${endX} ${centerY})`}
      />
    </g>
  );
};

const CustomTooltip: React.FC = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <Box className="top-classes-custom-tooltip">
        <p className="label">{`${label}`}</p>
        <p className="intro">{`Bookings: ${payload[0].value.toLocaleString()}`}</p>
      </Box>
    );
  }
  return null;
};

const TopClassesChart: React.FC = () => {
  const xAxisDomain = [0, 5000];
  const xAxisTicks = [0, 1000, 2000, 3000, 4000, 5000];
  const yAxisWidth = 100;
  const chartLeftMargin = 10;
  const chartRightMargin = 30;

  const rowHeight = 50;
  const chartWrapperHeight = chartData.length * rowHeight;
  const chartWrapperStyle = { height: `${chartWrapperHeight}px` };

  return (
    <Card className="top-classes-card">
      <CardHeader
        avatar={<Box className="card-header-avatar-container"> <TopClassesIcon /> </Box>}
        title={<Typography variant="h6" component="div" className="card-header-title"> Top 5 Most Booked Classes </Typography>}
      />
      <CardContent className="top-chart-content-area">
        <Box className="chart-layout-container-top-classes">
          <Box className="chart-scroll-container-top-classes">
            <Box className="chart-wrapper-top-classes" style={chartWrapperStyle}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: chartRightMargin, left: chartLeftMargin, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#e0e0e0" />
                  <XAxis type="number" domain={xAxisDomain} ticks={xAxisTicks} hide={true} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={yAxisWidth}
                  />
                  <Tooltip cursor={false} content={<CustomTooltip />} />
                  <Bar dataKey="bookings" shape={<DiamondBarShape />} barSize={10} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
          <Box className="fixed-x-axis-container-top-classes">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: chartRightMargin, left: yAxisWidth + chartLeftMargin, bottom: 0 }}>
                <YAxis type="category" dataKey="name" hide={true} />
                <ReferenceLine x={0} stroke="#6b7280" strokeWidth={1} />
                <XAxis
                  type="number"
                  domain={xAxisDomain}
                  ticks={xAxisTicks}
                  axisLine={false}
                  tickLine={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TopClassesChart;