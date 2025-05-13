import React, { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  SxProps,
  Theme,
  ToggleButtonGroup,
  ToggleButton
} from '@mui/material';
import { 
  MoreVert as MoreVertIcon, 
  Settings as SettingsIcon,
  Message as MessageIcon,
  TrendingUp as TrendingUpIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon
} from '@mui/icons-material';
import CountUp from 'react-countup';
import GroupsIcon from '@mui/icons-material/Groups';

// Import your API services and constants
import { apiGet } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";

// [Previous interfaces remain the same]
interface DailySummary {
  new: number;
  lost: number;
}

interface CurrentMonthData {
  newLeads: number;
  lostLeads: number;
  totalLeads: number;
  dailySummary: Record<string, DailySummary>;
}

interface LeadSummaryResponse {
  previousMonthLeads: number;
  currentMonth: CurrentMonthData;
}

interface DailyDataItem {
  day: number;
  date: string | null;
  sales: number;
  salesPercent: number;
  lost: number;
  lostPercent: number;
}

interface TotalLeadsSummaryCardProps {
  leadSummaryData?: LeadSummaryResponse;
  isLoadingMetrics?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onSettingsClick?: () => void;
}

const TotalLeadsSummaryCard: React.FC<TotalLeadsSummaryCardProps> = ({
  leadSummaryData,
  isLoadingMetrics = true,
  className,
  style,
  onSettingsClick = () => {}
}) => {
  // State hooks
  const [showPercentage, setShowPercentage] = useState(true);
  const [showMessageIcon, setShowMessageIcon] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoading, setIsLoading] = useState(isLoadingMetrics);
  const [leadData, setLeadData] = useState<LeadSummaryResponse | null>(null);

  // Toggle handlers
  const handleToggleChange = (event, newValue) => {
    if (newValue !== null) {
      setShowPercentage(newValue === '%');
    }
  };

  // Fetch lead summary data
  useEffect(() => {
    const fetchLeadSummary = async () => {
      try {
        setIsLoading(true);
        const response = await apiGet(API.GET_LEAD_SUMMARY_API);
        
        if (response?.status?.code === 1000) {
          // Deep copy to ensure proper state update
          const fetchedData: LeadSummaryResponse = JSON.parse(JSON.stringify(response.data));
          setLeadData(fetchedData);
        } else {
          console.error('API returned non-success status:', response?.status);
          // Fallback to prop data if available
          setLeadData(leadSummaryData ?? null);
        }
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching lead summary:', err);
        // Fallback to prop data if available
        setLeadData(leadSummaryData ?? generateDummyData());
        setIsLoading(false);
      }
    };
    
    // Fetch data if no prop data is provided or if prop data is incomplete
    if (!leadSummaryData || !leadSummaryData.currentMonth) {
      fetchLeadSummary();
    } else {
      // Use prop data directly
      setLeadData(leadSummaryData);
      setIsLoading(isLoadingMetrics);
    }
  }, [leadSummaryData, isLoadingMetrics]);

  // Generate dummy data for testing
  const generateDummyData = (): LeadSummaryResponse => {
    const dailySummary = {};
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const daysInMonth = new Date(year, month, 0).getDate();
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = `${year}-${month.toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;
      
      // Generate some random data for visualization
      dailySummary[date] = {
        new: i % 7 === 0 ? Math.floor(Math.random() * 20) : 0,
        lost: i % 12 === 0 ? Math.floor(Math.random() * 5) : 0
      };
    }
    
    return {
      previousMonthLeads: 2,
      currentMonth: {
        newLeads: 1,
        lostLeads: 0,
        totalLeads: 1,
        dailySummary
      }
    };
  };

  // Prepare daily data for chart (from original file)
  const prepareDailyData = useMemo(() => {
    if (!leadData) return [];
    
    const { dailySummary } = leadData.currentMonth;
    const dailyDataArray: DailyDataItem[] = [];
    
    if (dailySummary) {
      Object.keys(dailySummary).sort().forEach((date) => {
        const day = parseInt(date.split('-')[2]);
        const { new: newLeads, lost: lostLeads } = dailySummary[date];
        
        // Calculate percentages if needed
        const newPercentage = leadData.currentMonth.totalLeads > 0 
          ? Math.round((newLeads / leadData.currentMonth.totalLeads) * 100) 
          : 0;
          
        const lostPercentage = leadData.currentMonth.totalLeads > 0 
          ? Math.round((lostLeads / leadData.currentMonth.totalLeads) * 100) 
          : 0;
        
        dailyDataArray.push({
          day,
          date,
          sales: newLeads,
          salesPercent: newPercentage,
          lost: lostLeads,
          lostPercent: lostPercentage
        });
      });
    }
    
    // Fill in missing days
    const daysInCurrentMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    for (let i = 1; i <= daysInCurrentMonth; i++) {
      if (!dailyDataArray.some(item => item.day === i)) {
        dailyDataArray.push({
          day: i,
          date: null,
          sales: 0,
          salesPercent: 0,
          lost: 0,
          lostPercent: 0
        });
      }
    }
    
    // Sort by day
    dailyDataArray.sort((a, b) => a.day - b.day);
    
    return dailyDataArray;
  }, [leadData]);

  // Memoized data processing to prevent unnecessary re-renders
  const processedData = useMemo(() => {
    if (!leadData) return null;

    const { currentMonth, previousMonthLeads } = leadData;
    const { newLeads = 0, lostLeads = 0, totalLeads = 0 } = currentMonth || {};

    // Calculate percentages
    const newLeadsPercentage = totalLeads > 0 
      ? Math.round((newLeads / totalLeads) * 100) 
      : 0;
    const lostLeadsPercentage = totalLeads > 0 
      ? Math.round((lostLeads / totalLeads) * 100) 
      : 0;

    return {
      previousMonthLeads,
      currentMonth: {
        newLeads,
        lostLeads,
        totalLeads
      },
      newLeadsPercentage,
      lostLeadsPercentage
    };
  }, [leadData]);

  // Menu handlers
  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSettingsClick = () => {
    onSettingsClick();
    handleMenuClose();
  };

  const handleMessageClick = () => {
    // Implement your message dialog logic here
    console.log('Message icon clicked');
    alert('Message dialog would open here');
  };

  // Styles
  const cardStyles: SxProps<Theme> = {
    position: 'relative', 
    borderRadius: '8px', 
    boxShadow: '0 4px 8px rgba(46, 173, 132, 0.4), 0 2px 4px rgba(0, 0, 0, 0.15)',
    overflow: 'hidden',
    width: '365px',
    height: '210px',
    ...style
  };

  // Loading state
  if (isLoading || !processedData) {
    return (
      <Card 
        sx={{
          ...cardStyles,
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
        }}
        className={className}
      >
        <CircularProgress size={40} />
      </Card>
    );
  }

  const { 
    previousMonthLeads, 
    currentMonth, 
    newLeadsPercentage, 
    lostLeadsPercentage
  } = processedData;

  const dailyData = prepareDailyData;

  return (
    <Card sx={cardStyles} className={className}>
      {/* Blue line with message icon on hover */}
      <Box 
        onMouseEnter={() => setShowMessageIcon(true)}
        onMouseLeave={() => setShowMessageIcon(false)}
        onClick={handleMessageClick}
        sx={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          width: '4px', 
          height: '40px', 
          backgroundColor: '#007BFF', 
          borderTopLeftRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {showMessageIcon && (
          <MessageIcon sx={{ 
            position: 'absolute', 
            color: '#fff', 
            fontSize: '16px',
            backgroundColor: '#007BFF', 
            borderRadius: '50%',
            padding: '4px',
            left: '20px'
          }} />
        )}
      </Box>
      
      <CardContent sx={{ padding: '12px', height: '100%', pt: 1 }}>
        {/* Header with title and controls */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
         <Box sx={{ display: 'flex', alignItems: 'center' }}>
  <Box 
    sx={{ 
      display: 'inline-flex',
      backgroundColor: '#f8f8f8',
      borderRadius: '50%',
      p: 0.8,
      mr: 1
    }}
  >
    <GroupsIcon sx={{ fontSize: 18, color: '#dc362e' }} /> {/* You can replace with any other relevant icon */}
  </Box>
  <Typography variant="subtitle1" sx={{ fontWeight: 500, fontSize: '16px', lineHeight: 1.2 }}>
    Total Leads Summary
  </Typography>
</Box>

          
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* Custom Toggle with # and % */}
            <ToggleButtonGroup
              exclusive
              size="small"
              value={showPercentage ? '%' : '#'}
              onChange={handleToggleChange}
              sx={{
                mr: 1,
                height: '19px',
                borderRadius: '12px',
                backgroundColor: '#f1f3f5',
                padding: '2px',
                '& .MuiToggleButtonGroup-grouped': {
                  border: 'none',
                  '&:not(:first-of-type)': {
                    marginLeft: '2px',
                  },
                },
                '& .MuiToggleButton-root': {
                  fontSize: '0.7rem',
                  minWidth: '30px',
                  height: '20px',
                  borderRadius: '10px',
                  padding: '0 8px',
                  color: '#555',
                  backgroundColor: 'transparent',
                },
                '& .MuiToggleButton-root.Mui-selected': {
                  backgroundColor: '#2979ff',
                  color: '#fff',
                  fontWeight: '600',
                },
              }}
            >
              <ToggleButton value="#" aria-label="numbers">
                #
              </ToggleButton>
              <ToggleButton value="%" aria-label="percentage">
                %
              </ToggleButton>
            </ToggleButtonGroup>
            
            {/* Three-dot menu */}
            <IconButton size="small" onClick={handleMenuOpen} sx={{ padding: '4px' }}>
              <MoreVertIcon fontSize="small" />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleSettingsClick}>
                <Typography variant="body2">Settings</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Metrics */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 1
        }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Previous Month
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              <CountUp end={previousMonthLeads} duration={1} />
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Current Month
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              <CountUp end={currentMonth.totalLeads} duration={1} />
            </Typography>
          </Box>
        </Box>

        {/* New and Lost Leads */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 1
        }}>
          {/* New Leads */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            color: '#666'
          }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: '#666' }}>
                New Leads
              </Typography>
              <Typography sx={{ fontWeight: 600, color: '#000', fontSize: '1.1rem' }}>
                {showPercentage 
                  ? `${newLeadsPercentage}%` 
                  : <CountUp end={currentMonth.newLeads} duration={1} />}
              </Typography>
            </Box>
            <ArrowUpwardIcon sx={{ ml: 1.5, color: 'success.main' }} />
          </Box>

          {/* Lost Leads */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            color: '#666'
          }}>
            <ArrowDownwardIcon sx={{ mr: 1.5, color: 'error.main' }} />
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Lost Leads
              </Typography>
              <Typography sx={{ fontWeight: 600, color: '#000', fontSize: '1.1rem' }}>
                {showPercentage 
                  ? `${lostLeadsPercentage}%` 
                  : <CountUp end={currentMonth.lostLeads} duration={1} />}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Chart - Implemented from the old file */}
        <Box sx={{ 
          display: 'flex',
          height: '35px',
          width: '100%',
          alignItems: 'flex-end',
          mt: 2
        }}>
          {prepareDailyData.map((day, index) => {
            const value = showPercentage
              ? { sales: day.salesPercent, lost: day.lostPercent }
              : { sales: day.sales, lost: day.lost };
              
            const hasData = value.sales > 0 || value.lost > 0;
            
            return (
              <Box 
                key={index} 
                sx={{ 
                  position: 'relative',
                  flex: 1,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  minWidth: '5px'
                }}
              >
                {/* Day Bar */}
                <Box sx={{ 
                  width: '90%', 
                  height: '70%',
                  backgroundColor: '#F5F5F5',
                  borderRadius: '1px',
                  position: 'relative',
                  overflow: 'visible'
                }}>
                  {/* Sales bar (Green) */}
                  {value.sales > 0 && (
                    <Box sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: '100%',
                      height: `${Math.min(100, value.sales * 2)}%`,
                      backgroundColor: '#22C55E',
                      borderRadius: '1px'
                    }}>
                      {/* Sales value label (only if high enough to show) */}
                      {value.sales >= 5 && (
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            position: 'absolute',
                            top: '-14px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            fontSize: '7px',
                            fontWeight: 'bold',
                            color: '#22C55E',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {value.sales}{showPercentage ? '%' : ''}
                        </Typography>
                      )}
                    </Box>
                  )}
                  
                  {/* Lost bar (Red) */}
                  {value.lost > 0 && (
                    <Box sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: '100%',
                      height: `${Math.min(100, value.lost * 2)}%`,
                      backgroundColor: '#EF4444',
                      borderRadius: '1px'
                    }}>
                      {/* Lost value label (only if high enough to show) */}
                      {value.lost >= 5 && (
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            position: 'absolute',
                            bottom: '-14px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            fontSize: '7px',
                            fontWeight: 'bold',
                            color: '#EF4444',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {value.lost}{showPercentage ? '%' : ''}
                        </Typography>
                      )}
                    </Box>
                  )}
                  
                  {/* Day number (always shown but small) */}
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      position: 'absolute',
                      bottom: '-10px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '6px',
                      color: hasData ? '#000' : '#6c757d'
                    }}
                  >
                    {day.day}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
};

export default TotalLeadsSummaryCard;