import React from 'react';
import { Card, CardContent, Typography, Box, IconButton } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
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

const CircularProgress: React.FC<CircularProgressProps> = ({
  percentage,
  size = 60,
  strokeWidth = 5,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <Box className="progress-circle-wrapper">
      <svg className="progress-circle-svg" viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="progress-circle-bg"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className="progress-circle-fg"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
          strokeDasharray={circumference}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <Box className="progress-text-container">
        <Typography className="progress-percentage">{`${percentage}%`}</Typography>
      </Box>
    </Box>
  );
};

const WalletAnalyticsCard: React.FC = () => {
  const totalPointsIssued = 12500;
  const totalPointsRedeemed = 8300;
  const pointsInCirculation = totalPointsIssued - totalPointsRedeemed;
  const redemptionRate = Math.round(
    (totalPointsRedeemed / totalPointsIssued) * 100
  );

  return (
    <Card className="wallet-analytics-card">
      <CardContent>
        <Box className="card-header">
          <Box className="card-title">
       
            <Box className="wallet-icon-box">
              <img src={Wallet_ana} alt="Wallet Icon" className="wallet-icon" />
            </Box>
            <Typography variant="h6" component="div">
              Wallet Analytics
            </Typography>
          </Box>
        {/* <IconButton size="small"><MoreVertIcon /></IconButton>         may be used for future */}
        </Box>

        <Box className="stats-container">
          <Box className="stat-item">
            <Box className="stat-box">
              <Box className="stat-header">
                <SendOutlinedIcon fontSize="small" />
                <Typography variant="body2">Total Points Issued</Typography>
              </Box>
              <Typography className="stat-value">
                {totalPointsIssued.toLocaleString()}
              </Typography>
            </Box>
          </Box>

          <Box className="stat-item">
            <Box className="stat-box">
              <Box className="stat-header">
                <LocalOfferOutlinedIcon fontSize="small" />
                <Typography variant="body2">Total Points Redeemed</Typography>
              </Box>
              <Typography className="stat-value">
                {totalPointsRedeemed.toLocaleString()}
              </Typography>
            </Box>
          </Box>

          <Box className="stat-item">
            <Box className="stat-box">
              <Box className="stat-header">
                <LoopOutlinedIcon fontSize="small" />
                <Typography variant="body2">Points in Circulation</Typography>
              </Box>
              <Typography className="stat-value">
                {pointsInCirculation.toLocaleString()}
              </Typography>
            </Box>
          </Box>

          <Box className="stat-item">
            <Box className="stat-box conversion-rate">
              <CircularProgress percentage={redemptionRate} />
              <Typography className="progress-label">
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
