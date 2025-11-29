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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import price from '../../../../../../assets/media/gif/price.gif';
import './PriceComparisonChart.scss';

import { apiGet } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

const chartData = [
  { name: 'Vendor A', price: 56 },
  { name: 'Vendor B', price: 64 },
  { name: 'Vendor C', price: 76 },
  { name: 'Vendor D', price: 79 },
  { name: 'Vendor E', price: 70 },
  { name: 'Vendor F', price: 37 },
  { name: 'Vendor G', price: 59 },
  { name: 'Vendor H', price: 88 },
];


const PriceComparisonChart:React.FC<{ branchId: number }> = ({ branchId }) => {
  const dataPointWidth = 120;
  const calculatedChartWidth = dataPointWidth * chartData.length;
  const [product, setProduct] = useState('product1');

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


  const fetchPriceComparison = (params: any, callback: (data: any) => void) => {
    apiGet(`${API.GET_VENDOR_PRICE_COMPARISON_API}?${params}`)
      .then((res) => {
        if (res?.status?.code === 1000) {
          if (callback) callback(res.data);
        } else {
          showAlert(
            res?.status?.message || 'Failed to fetch price comparison.',
            'error'
          );
        }
      })
      .catch(() => {
        showAlert('Error occurred while fetching price comparison.', 'error');
      });
  };

  const handleProductChange = (event: SelectChangeEvent) => {
    setProduct(event.target.value as string);
  };



  return (
    <Card className="price-comparison-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <CardContent>
        <Box className="price-comparison-header">
          <Box className="price-comparison-title">
            <Box className="title-gif-wrapper">
              <img src={price} alt="Price Comparison" className="title-gif" />
            </Box>
            <Typography variant="h6">Price Comparison By Vendor</Typography>
          </Box>
          <Box className="price-comparison-actions">
            <FormControl size="small" className="product-select-form">
              <Select value={product} onChange={handleProductChange}>
                <MenuItem value="product1">Product 1</MenuItem>
                <MenuItem value="product2">Product 2</MenuItem>
                <MenuItem value="product3">Product 3</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
        <Box className="price-comparison-chart-container">
          <Box className="price-comparison-fixed-y-axis">
            <Box style={{ width: '60px', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData} // Using the static chartData
                  margin={{ top: 15, right: 0, left: 0, bottom: 40 }}
                >
                  <YAxis
                    domain={[0, 120]}
                    ticks={[0, 20, 40, 60, 80, 100, 120]}
                    tickLine={false}
                    axisLine={false}
                    label={{
                      value: 'Price',
                      angle: -90,
                      position: 'insideLeft',
                      offset: 10,
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
          <Box className="price-comparison-chart-scroll-container">
            <Box style={{ width: `${calculatedChartWidth}px`, height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData} // Using the static chartData
                  margin={{ top: 15, right: 10, left: 0, bottom: 5 }}
                  barSize={60}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                  />
                  <YAxis
                    hide
                    domain={[0, 120]}
                    ticks={[0, 20, 40, 60, 80, 100, 120]}
                  />
                  <Tooltip cursor={false} contentStyle={{ display: 'none' }} />
                  <Bar
                    dataKey="price"
                    fill="#60a5fa"
                    radius={[6, 6, 0, 0]}
                    background={{ fill: '#dbeafe' }}
                  >
                    <LabelList
                      dataKey="price"
                      position="top"
                      dy={-8}
                      fill="#4A4A4A"
                      fontSize="0.8rem"
                      fontWeight="bold"
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
        <Box className="price-comparison-xaxis-label-container">
          <Typography className="recharts-label">Vendors</Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PriceComparisonChart;