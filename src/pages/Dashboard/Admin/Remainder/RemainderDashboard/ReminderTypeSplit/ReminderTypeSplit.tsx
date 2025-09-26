import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import Box from '@mui/material/Box';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import './ReminderTypeSplit.scss';
import dashboard from '../../../../../../assets/media/gif/dashboard.gif';

const data = [
  { name: 'Action-Oriented', value: 60, color: '#5B7CFA' },
  { name: 'Informational', value: 30, color: '#4CAF50' },
  { name: 'Escalation', value: 10, color: '#FF9800' }
];

const RADIAN = Math.PI / 180;

interface RemainderTypeSplitProps{
  branchId : Number
}

const renderCustomizedLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percent
}: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      className="chart-label-split"
      textAnchor={x > cx ? 'start' : 'end'}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const ReminderTypeSplit: React.FC<RemainderTypeSplitProps> = () => {
  return (
    <Box className="reminder-type-card-split">

      <Box className="card-header-split">
        <Box className="header-left-split">
          <Box className="icon-container-split">
     
            <img src={dashboard} alt="Reminder Type" className="header-gif-split" />
          </Box>
          <h3 className="card-title-split">Reminder Type Split</h3>
        </Box>
        {/* <IconButton size="small">
          <MoreVertIcon />
        </IconButton> */}
      </Box>


      <Box className="card-content-split">
        <Box className="chart-container-split">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={90}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </Box>


        <Box className="legend-split">
          {data.map((item, index) => (
            <Box key={index} className="legend-item-split">
              <Box
                className="legend-dot-split"
                style={{ '--dot-color': item.color } as React.CSSProperties}
              ></Box>
              <span className="legend-text-split">{item.name}</span>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default ReminderTypeSplit;
