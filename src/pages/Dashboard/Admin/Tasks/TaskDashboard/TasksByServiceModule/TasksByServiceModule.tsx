import React from 'react';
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
import './TasksByServiceModule.scss';
import clipboardgear from '../../../../../../assets/media/gif/clipboard-gear.gif';


interface TasksByServiceModuleProps {
  branchId: number;
}

const serviceData = [
  { name: 'Membership', value: 85, color: '#34c759' },
  { name: 'PT Session', value: 70, color: '#00a9e0' },
  { name: 'Class', value: 55, color: '#007aff' },
  { name: 'Campaign', value: 40, color: '#ff3b30' },
  { name: 'Engagement Session', value: 25, color: '#ff9500' },
];

const inventoryData = [
  { name: 'Operational Inventory', value: 75, color: '#34c759' },
  { name: 'Promotional Inventory', value: 50, color: '#00a9e0' },
];

const TasksByServiceModule: React.FC<TasksByServiceModuleProps> = () => {
  const [serviceType, setServiceType] = React.useState('Feedback');
  const [displayType, setDisplayType] = React.useState<'number' | 'percent'>('number');

  const handleChange = (event: any) => {
    setServiceType(event.target.value);
  };

  const handleToggle = (type: 'number' | 'percent') => {
    setDisplayType(type);
  };

  const dataToRender = serviceType === 'Inventory' ? inventoryData : serviceData;

  const radius = 90;
  const strokeWidth = 14;

  return (
    <Card className="tasks-card-by-service-module">
      <CardContent>
      
        <Box className="card-header-by-service-module">
          <Box className="card-title-section-by-service-module">
             <Box className="icon-container-action-service-module">
              <img src={clipboardgear} alt="midnight icon" className="gif-icon-action" />
            </Box>
            <Typography variant="h6" component="div" className="card-title-title-by-service-module">
              Tasks by Service Module
            </Typography>
          </Box>
          <Box className="card-actions-by-service-module">
            <Box className="toggle-buttons-by-service-module">
              <button
                className={`toggle-button-by-service-module ${displayType === 'number' ? 'active' : ''}`}
                onClick={() => handleToggle('number')}
              >
                #
              </button>
              <button
                className={`toggle-button-by-service-module ${displayType === 'percent' ? 'active' : ''}`}
                onClick={() => handleToggle('percent')}
              >
                %
              </button>
            </Box>
           {/* <IconButton size="small"><MoreVertIcon /></IconButton>         may be used for future */}
          </Box>
        </Box>

  
        <Box className="card-subheader-by-service-module">
          <Typography color="text.secondary" className="total-tasks-by-service-module">
            Total Tasks : 200
          </Typography>
          <FormControl size="small" variant="outlined" className="feedback-dropdown-by-service-module">
            <Select
              value={serviceType}
              onChange={handleChange}
              displayEmpty
              inputProps={{ 'aria-label': 'Without label' }}
            >
              <MenuItem value="Feedback">Feedback</MenuItem>
              <MenuItem value="Inventory">Inventory</MenuItem>
            </Select>
          </FormControl>
        </Box>

  
        <Box className="chart-section-by-service-module">
          <Box className="chart-container-by-service-module">
            <svg width="220" height="220" viewBox="0 0 250 250">
              <g transform="rotate(-90 100 100)">
                {dataToRender.map((item, index) => {
                  const ringRadius = radius - index * (strokeWidth + 4);
                  const ringCircumference = 2 * Math.PI * ringRadius;

          
                  const valuePercent =
                    displayType === 'percent'
                      ? item.value
                      : (item.value / 100) * 200; 
                  const ringOffset =
                    ringCircumference - (valuePercent / 100) * ringCircumference;

                  return (
                    <React.Fragment key={item.name}>
                      <circle
                        className="progress-ring-bg-by-service-module"
                        stroke="#e6e6e6"
                        strokeWidth={strokeWidth}
                        fill="transparent"
                        r={ringRadius}
                        cx="100"
                        cy="100"
                      />
                      <circle
                        className="progress-ring-circle-by-service-module"
                        stroke={item.color}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        fill="transparent"
                        r={ringRadius}
                        cx="100"
                        cy="100"
                        style={{
                          strokeDasharray: ringCircumference,
                          strokeDashoffset: ringOffset,
                        }}
                      />
                    </React.Fragment>
                  );
                })}
              </g>
            </svg>
          </Box>
          <Box className="legend-container-by-service-module">
            {dataToRender.map((item) => (
              <Box key={item.name} className="legend-item-by-service-module">
                <Box
                  className="legend-color-by-service-module"
                  style={{ backgroundColor: item.color }}
                />
                <Typography variant="body2">{item.name}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default TasksByServiceModule;
