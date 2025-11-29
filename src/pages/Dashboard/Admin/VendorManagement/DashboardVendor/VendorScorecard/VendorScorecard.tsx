import React, { useState } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import credit from '../../../../../../assets/media/gif/credit.gif';
import StarIcon from '@mui/icons-material/Star';
import './VendorScorecard.scss';

import { apiGet } from '../../../../../../services/ApiServices';
import * as API from '../../../../../../constants/api';
import CustomAlert from '../../../../../../components/Alert/CustomAlert';

const chartData = [
  { name: 'Vendor 1', rating: 2.5 },
  { name: 'Vendor 2', rating: 4.2 },
  { name: 'Vendor 3', rating: 4.5 },
  { name: 'Vendor 4', rating: 3.5 },
  { name: 'Vendor 5', rating: 5.0 },
  { name: 'Vendor 6', rating: 3.8 },
  { name: 'Vendor 7', rating: 4.8 },
  { name: 'Vendor 8', rating: 2.2 },
];

const CustomXAxisTick = (props: any) => {
  const { x, y } = props;
  return (
    <g transform={`translate(${x},${y})`}>
      <foreignObject x={-12} y={-10} width={24} height={50}>
        <StarIcon className="custom-tick-star-icon" />
      </foreignObject>
    </g>
  );
};

const VendorScorecard: React.FC = () => {
  const dataPointHeight = 50;
  const calculatedChartHeight = dataPointHeight * chartData.length;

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

  const fetchVendorScorecard = (callback: (data: any) => void) => {
    apiGet(API.GET_VENDOR_SCORECARD_API)
      .then((res) => {
        if (res?.status?.code === 1000) {
          if (callback) callback(res.data);
        } else {
          showAlert(
            res?.status?.message || 'Failed to fetch vendor scorecard.',
            'error'
          );
        }
      })
      .catch(() => {
        showAlert('Error occurred while fetching vendor scorecard.', 'error');
      });
  };

  return (
    <Card className="vendor-scorecard">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <CardContent>
        <Box className="vendor-scorecard-header">
          <Box className="vendor-scorecard-title">
            <Box className="vendor-scorecard-icon-wrapper">
              <img
                src={credit}
                alt="Credit score icon"
                className="vendor-scorecard-gif-icon"
              />
            </Box>
            <Typography variant="h6">Vendor Scorecard Comparison</Typography>
          </Box>
        </Box>

        <Box className="vendor-scorecard-content-wrapper">
          <Box className="vendor-scorecard-scroll-container">
            <Box
              className="chart-dynamic-height-wrapper"
              style={{ height: `${calculatedChartHeight}px` }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: -40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    axisLine={false}
                    tickLine={false}
                    hide
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                   
                    width={100}
                  />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar
                    dataKey="rating"
                    fill="#2dd4bf"
                    barSize={15}
                    radius={[0, 10, 10, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          <Box className="vendor-scorecard-fixed-x-axis">
            <ResponsiveContainer width="100%" height={60}>
              <BarChart
                data={chartData}
                layout="vertical"
              
                margin={{ top: 5, right: 20, left: 60, bottom: 20 }}
              >
                <XAxis
                  type="number"
                  domain={[0, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  axisLine={false}
                  tickLine={false}
                  tick={<CustomXAxisTick />}
                  label={{
                    value: 'Vendor Rating',
                    position: 'insideBottom',
                    offset: -15,
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
        <Box >
          <Typography variant="caption">
            Vendor Rating
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default VendorScorecard;