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
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import box from '../../../../../../assets/media/gif/box.gif';
import './ProductOrderVolume.scss';

import { apiGet } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

const chartData = [
  { name: 'Product 1', quantity: 2800 },
  { name: 'Product 2', quantity: 3600 },
  { name: 'Product 3', quantity: 2000 },
  { name: 'Product 4', quantity: 1500 },
  { name: 'Product 5', quantity: 3700 },
  { name: 'Product 6', quantity: 2900 },
  { name: 'Product 7', quantity: 3500 },
  { name: 'Product 8', quantity: 2400 },
];

const ProductOrderVolume: React.FC = () => {
  const dataPointHeight = 50;
  const calculatedChartHeight = dataPointHeight * chartData.length;
  const [vendor, setVendor] = useState('all');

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

  const fetchProductOrderVolume = (
    params: any,
    callback: (data: any) => void
  ) => {
    apiGet(`${API.GET_VENDOR_PRODUCT_ORDER_VOLUME_API}?${params}`)
      .then((res) => {
        if (res?.status?.code === 1000) {
          if (callback) callback(res.data);
        } else {
          showAlert(
            res?.status?.message || 'Failed to fetch product order volume.',
            'error'
          );
        }
      })
      .catch(() => {
        showAlert('Error occurred while fetching product order volume.', 'error');
      });
  };

  const handleVendorChange = (event: SelectChangeEvent) => {
    setVendor(event.target.value as string);
  };

  return (
    <Card className="frequently-ordered-card">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <CardContent>
        <Box className="frequently-ordered-header">
          <Box className="frequently-ordered-title">
            <Box className="frequently-ordered-icon-wrapper">
              <img
                src={box}
                alt="Frequently ordered products icon"
                className="frequently-ordered-gif-icon"
              />
            </Box>
            <Typography variant="h6">Product Order Volume</Typography>
          </Box>
          <Box className="header-controls">
            <FormControl size="small" className="vendor-select-form">
              <Select
                value={vendor}
                onChange={handleVendorChange}
                displayEmpty
                className="vendor-select"
              >
                <MenuItem value="all">All Vendor</MenuItem>
                <MenuItem value="vendor1">Vendor 1</MenuItem>
                <MenuItem value="vendor2">Vendor 2</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <Box className="frequently-ordered-content-wrapper">
          <Box className="scrollable-chart-container">
            <Box
              className="chart-dynamic-height-wrapper"
              style={{ height: `${calculatedChartHeight}px` }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: -5, bottom: 5 }}
                >
                  <XAxis type="number" domain={[0, 6000]} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    width={70}
                  />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar
                    dataKey="quantity"
                    fill="#3b82f6"
                    radius={[10, 10, 10, 10]}
                    barSize={15}
                    background={{ fill: '#f3f4f6', radius: 10 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          <Box className="fixed-x-axis-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 70, bottom: 30 }}
              >
                <XAxis
                  type="number"
                  domain={[0, 6000]}
                  ticks={[0, 1000, 2000, 3000, 4000, 5000, 6000]}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: 'Quantity Ordered',
                    position: 'insideBottom',
                    offset: -5,
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ProductOrderVolume;