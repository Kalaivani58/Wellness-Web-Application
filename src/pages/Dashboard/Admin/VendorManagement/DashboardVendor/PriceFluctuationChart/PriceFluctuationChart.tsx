import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import best from '../../../../../../assets/media/gif/best.gif';
import './PriceFluctuationChart.scss';
import { apiGet } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

const data = [
  { name: 'Week 1', 'Vendor 1': 70, 'Vendor 2': 110, 'Vendor 3': 130, 'Vendor 4': 180 },
  { name: 'Week 2', 'Vendor 1': 100, 'Vendor 2': 120, 'Vendor 3': 190, 'Vendor 4': 200 },
  { name: 'Week 3', 'Vendor 1': 100, 'Vendor 2': 150, 'Vendor 3': 230, 'Vendor 4': 260 },
  { name: 'Week 4', 'Vendor 1': 110, 'Vendor 2': 130, 'Vendor 3': 220, 'Vendor 4': 260 },
  { name: 'Week 5', 'Vendor 1': 60, 'Vendor 2': 100, 'Vendor 3': 130, 'Vendor 4': 200 },
  { name: 'Week 6', 'Vendor 1': 90, 'Vendor 2': 140, 'Vendor 3': 180, 'Vendor 4': 240 },
  { name: 'Week 7', 'Vendor 1': 120, 'Vendor 2': 160, 'Vendor 3': 210, 'Vendor 4': 250 },
];

const legendPayload = [
  { value: 'Vendor 1', type: 'line' as const, id: 'v1', color: '#6495ED' },
  { value: 'Vendor 2', type: 'line' as const, id: 'v2', color: '#90EE90' },
  { value: 'Vendor 3', type: 'line' as const, id: 'v3', color: '#FFA07A' },
  { value: 'Vendor 4', type: 'line' as const, id: 'v4', color: '#00CED1' },
];

const PriceFluctuationChart: React.FC<{ branchId: number }> = ({ branchId }) => {
  const dataPointWidth = 120;
  const calculatedChartWidth = dataPointWidth * data.length;
  const [product, setProduct] = useState('product');

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<
    'error' | 'warning' | 'info' | 'success'
  >('success');

  const showAlert = (
    message: string,
    severity: 'error' | 'warning' | 'info' | 'success'
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const fetchPriceFluctuation = (params: any, callback: (data: any) => void) => {
    apiGet(`${API.GET_VENDOR_PRICE_FLUCTUATION_API}?${params}`)
      .then((res) => {
        if (res?.status?.code === 1000) {
          if (callback) callback(res.data);
        } else {
          showAlert(
            res?.status?.message || 'Failed to fetch price fluctuation.',
            'error'
          );
        }
      })
      .catch(() => {
        showAlert('Error occurred while fetching price fluctuation.', 'error');
      });
  };

  const handleProductChange = (event: SelectChangeEvent) => {
    setProduct(event.target.value as string);
  };

  return (
    <Card className="price-fluctuation-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <CardContent>
        <Box className="price-fluctuation-header">
          <Box className="price-fluctuation-title">
            <Box className="price-fluctuation-icon-wrapper">
              <img
                src={best}
                alt="Price fluctuation icon"
                className="price-fluctuation-gif-icon"
              />
            </Box>
            <Typography variant="h6">Price Fluctuation Over Time</Typography>
          </Box>
          <Box className="header-controls">
            <FormControl size="small" className="product-select-form">
              <Select
                value={product}
                onChange={handleProductChange}
                displayEmpty
                className="product-select"
              >
                <MenuItem value="product">Product</MenuItem>
                <MenuItem value="product1">Product 1</MenuItem>
                <MenuItem value="product2">Product 2</MenuItem>
              </Select>
            </FormControl>
        
          </Box>
        </Box>

        <Box className="price-fluctuation-content-wrapper">
          <Box className="price-fluctuation-chart-container">
            <Box className="price-fluctuation-fixed-y-axis">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 42 }}>
                  <YAxis
                    domain={[0, 300]}
                    ticks={[0, 50, 100, 150, 200, 250, 300]}
                    tickLine={false}
                    axisLine={false}
                    label={{ value: 'Price', angle: -90, position: 'insideLeft', offset: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>

            <Box className="price-fluctuation-chart-scroll-container">
              <Box
                className="chart-dynamic-width-wrapper"
                style={{ width: `${calculatedChartWidth}px` }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data} margin={{ top: 5, right: 30, left: 25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={true} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} />
                    <YAxis hide domain={[0, 300]} ticks={[0, 50, 100, 150, 200, 250, 300]} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Legend content={<></>} />
                    <Line type="monotone" dataKey="Vendor 1" stroke="#6495ED" activeDot={{ r: 6 }} dot={{ r: 4 }} strokeWidth={2} />
                    <Line type="monotone" dataKey="Vendor 2" stroke="#90EE90" activeDot={{ r: 6 }} dot={{ r: 4 }} strokeWidth={2} />
                    <Line type="monotone" dataKey="Vendor 3" stroke="#FFA07A" activeDot={{ r: 6 }} dot={{ r: 4 }} strokeWidth={2} />
                    <Line type="monotone" dataKey="Vendor 4" stroke="#00CED1" activeDot={{ r: 6 }} dot={{ r: 4 }} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </Box>
          </Box>

          <Box className="price-fluctuation-bottom-container">
            <Typography className="recharts-label">Time (Week)</Typography>
            <Legend payload={legendPayload} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PriceFluctuationChart;