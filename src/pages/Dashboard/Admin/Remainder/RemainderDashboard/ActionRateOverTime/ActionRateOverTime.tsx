import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  
  ToggleButton,
  Box,
  ToggleButtonGroup,
} from '@mui/material';
// import { MoreVert } from '@mui/icons-material';
import {
  ResponsiveContainer,
  ScatterChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Scatter,
  ReferenceLine,
} from 'recharts';
import './ActionRateOverTime.scss';
import midnight from '../../../../../../assets/media/gif/midnight.gif';

interface ActionRateOverTimeProps{
  branchId : Number 
}

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}/${month}/${day}`;
};

const ActionRateOverTime:React.FC<ActionRateOverTimeProps> = () => {
  const [view, setView] = useState('D');

  const handleViewChange = (
    _event: React.MouseEvent<HTMLElement>,
    newView: string
  ) => {
    if (newView !== null) {
      setView(newView);
    }
  };

  const { data, domain, ticks, labels } = useMemo(() => {
    const today = new Date();
    let labels: string[] = [];
    let chartData: { x: number; y: number }[] = [];

    const generateRandomData = (count: number) => {
      return Array.from({ length: count }, (_, i) => ({
        x: i + 1,
        y: Math.floor(Math.random() * 80) + 20,
      }));
    };

    switch (view) {
      case 'W': {
        const currentDayOfWeek = today.getDay();
        const startDateOfWeek = new Date(today);
        startDateOfWeek.setDate(today.getDate() - currentDayOfWeek);
        labels = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(startDateOfWeek);
          d.setDate(startDateOfWeek.getDate() + i);
          return formatDate(d);
        });
        chartData = generateRandomData(7);
        break;
      }
      case 'M':
        labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
        chartData = generateRandomData(5);
        break;
      case 'D':
      default:
        labels = ['12am', '3am', '6am', '9am', '12pm', '3pm', '6pm', '9pm'];
        chartData = generateRandomData(8);
        break;
    }

    return {
      data: chartData,
      domain: [0.5, labels.length + 0.5],
      ticks: Array.from({ length: labels.length }, (_, i) => i + 1),
      labels: labels,
    };
  }, [view]);

  return (
    <Card className="action-rate-card-action">
      <CardContent>
        <Box className="card-header-action">
          <Box className="card-title-container-action">
            <Box className="icon-container-action">
              <img src={midnight} alt="midnight icon" className="gif-icon-action" />
            </Box>
            <Typography variant="h6" className="card-title-action">
              Action Rate Over Time
            </Typography>
          </Box>
          <Box className="card-controls-action">
            <ToggleButtonGroup
              value={view}
              exclusive
              onChange={handleViewChange}
              aria-label="time range"
              className="time-toggle-action"
            >
              <ToggleButton value="D" aria-label="day">D</ToggleButton>
              <ToggleButton value="W" aria-label="week">W</ToggleButton>
              <ToggleButton value="M" aria-label="month">M</ToggleButton>
            </ToggleButtonGroup>
            {/* <IconButton size="small" className="more-button-action">
              <MoreVert />
            </IconButton> */}
          </Box>
        </Box>
        <Box className="chart-layout-container-action">

            <Box className="y-axis-container-action">
                <ResponsiveContainer width="100%" height={220}>
                    <ScatterChart margin={{ top: 40, right: 0, bottom: 20, left: -10 }}>
                        <YAxis
                            dataKey="y"
                            type="number"
                            domain={[0, 100]}
                            ticks={[0, 20, 40, 60, 80, 100]}
                            tickFormatter={(tick) => `${tick}%`}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#888', fontSize: 12 }}
                        />
                    </ScatterChart>
                </ResponsiveContainer>
            </Box>
     
            <Box className="chart-container-action">
            <Box className="chart-wrapper-action">
                <ResponsiveContainer width="100%" height={250}>
                <ScatterChart margin={{ top: 40, right: 20, bottom: 20, left: -20 }}>
                    <CartesianGrid
                    strokeDasharray="4 4"
                    horizontal={true}
                    vertical={false}
                    stroke="#EAEAEA"
                    />
                    <ReferenceLine y={0} stroke="#888888" strokeWidth={1.5} />
                    <XAxis
                    dataKey="x"
                    type="number"
                    domain={domain}
                    ticks={ticks}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#888', fontSize: 12 }}
                    padding={{ left: 20, right: 20 }}
                    tickFormatter={(tick) => labels[tick - 1] || ''}
                    />
                    <YAxis
                        hide={true}
                        dataKey="y"
                        type="number"
                        domain={[0, 100]}
                        ticks={[0, 20, 40, 60, 80, 100]}
                    />
                    <Scatter data={data} fill={'#5465FF'} />
                </ScatterChart>
                </ResponsiveContainer>
            </Box>
            </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ActionRateOverTime;