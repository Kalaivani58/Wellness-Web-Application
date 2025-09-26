import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import LoopOutlinedIcon from '@mui/icons-material/LoopOutlined';
import Wallet_ana from '../../../../../../assets/media/gif/wallet.gif';
import './WalletAnalyticsCard.scss';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
}

interface WalletAnalyticsCardProps{
  branchId : Number
}

const CircularProgress: React.FC<CircularProgressProps> = ({
  percentage,
  size = 60,
  strokeWidth = 5,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <Box className="stat-progress-circle-wrapper">
      <svg className="stat-progress-circle-svg" viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="stat-progress-circle-bg"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className="stat-progress-circle-fg"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
          strokeDasharray={circumference}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <Box className="stat-progress-text-container">
        <Typography className="stat-progress-percentage">{`${percentage}%`}</Typography>
      </Box>
    </Box>
  );
};

const WalletAnalyticsCard: React.FC<WalletAnalyticsCardProps> = () => {
  const totalPointsIssued = 12500;
  const totalPointsRedeemed = 8300;
  const pointsInCirculation = totalPointsIssued - totalPointsRedeemed;
  const redemptionRate = Math.round(
    (totalPointsRedeemed / totalPointsIssued) * 100
  );

  return (
    <Card className="stat-wallet-analytics-card">
      <CardContent>
        <Box className="stat-card-header">
          <Box className="stat-card-title">
            <Box className="stat-wallet-icon-box">
              <img src={Wallet_ana} alt="Wallet Icon" className="stat-wallet-icon" />
            </Box>
            <Typography variant="h6" >
              Wallet Analytics
            </Typography>
          </Box>
        </Box>

        <Box className="stat-stats-container">
          <Box className="stat-stat-item">
            <Box className="stat-stat-box">
              <Box className="stat-stat-header">
                <SendOutlinedIcon fontSize="small" />
                <Typography variant="body2">Total Points Issued</Typography>
              </Box>
              <Typography className="stat-stat-value">
                {totalPointsIssued.toLocaleString()}
              </Typography>
            </Box>
          </Box>

          <Box className="stat-stat-item">
            <Box className="stat-stat-box">
              <Box className="stat-stat-header">
                <LocalOfferOutlinedIcon fontSize="small" />
                <Typography variant="body2">Total Points Redeemed</Typography>
              </Box>
              <Typography className="stat-stat-value">
                {totalPointsRedeemed.toLocaleString()}
              </Typography>
            </Box>
          </Box>

          <Box className="stat-stat-item">
            <Box className="stat-stat-box">
              <Box className="stat-stat-header">
                <LoopOutlinedIcon fontSize="small" />
                <Typography variant="body2">Points in Circulation</Typography>
              </Box>
              <Typography className="stat-stat-value">
                {pointsInCirculation.toLocaleString()}
              </Typography>
            </Box>
          </Box>

          <Box className="stat-stat-item">
            <Box className="stat-stat-box stat-conversion-rate">
              <CircularProgress percentage={redemptionRate} />
              <Typography className="stat-progress-label">
                Redemption Rate
              </Typography>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default WalletAnalyticsCard;