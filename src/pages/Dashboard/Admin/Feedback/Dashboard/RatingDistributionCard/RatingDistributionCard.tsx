import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    IconButton,
    Menu,
    MenuItem,
    CircularProgress,
    Tooltip,
    Button,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import StarIcon from "@mui/icons-material/Star";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Text } from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./RatingDistributionCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface RatingData {
    name: string;
    value: number;
    color: string;
    percentage?: number;
}

interface RatingDistributionCardProps {
    branchId: number | null;
    refreshData: boolean;
    setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
}

const COLORS = ["#00C70A", "#3A86FF", "#FFAE4C", "#A162E8"]; 

const RatingDistributionCard: React.FC<RatingDistributionCardProps> = ({
    branchId,
    refreshData,
    setRefreshData,
}) => {
    const [ratingData, setRatingData] = useState<RatingData[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [totalResponses, setTotalResponses] = useState<number>(0);

    const fetchRatingDistribution = useCallback(() => {
        if (branchId === null || branchId === undefined || branchId <= 0) {
            console.warn("Invalid branchId, skipping fetchRatingDistribution:", branchId);
            setLoading(false);
            setRatingData([]);
            setTotalResponses(0);
            setError("Please select a valid branch to view rating distribution.");
            return;
        }

        setLoading(true);
        setError(null);

        const url = `${API.GET_RATING_DISTRIBUTION_API}?branchId=${branchId}`;
        apiGet(url)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    const apiData = response.data || {};
                    const total = Object.values(apiData).reduce((sum: number, val: any) => sum + val, 0);
                    setTotalResponses(total);

                  
                    const transformedData: RatingData[] = [
                        { name: "PT Session", value: apiData.pt_session || 0, color: COLORS[0] },
                        { name: "Classes", value: apiData.classes || 0, color: COLORS[1] },
                        { name: "Events", value: apiData.events || 0, color: COLORS[2] },
                        { name: "Competition", value: apiData.competition || 0, color: COLORS[3] },
                    ].map(item => ({
                        ...item,
                        percentage: total > 0 ? Math.round((item.value / total) * 100) : 0
                    }));

                    setRatingData(transformedData);
                } else {
                    throw new Error(response?.status?.message || "Failed to load rating distribution");
                }
            })
            .catch((err) => {
                setError(err instanceof Error ? err.message : "Failed to fetch rating distribution");
            })
            .finally(() => {
                setLoading(false);
                setRefreshData(false);
            });
    }, [branchId, setRefreshData]);

    useEffect(() => {
        fetchRatingDistribution();
    }, [fetchRatingDistribution, refreshData]);

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleRefresh = () => {
        setRefreshData(true);
        handleMenuClose();
    };

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="custom-tooltip">
                    <p><strong>{data.name}</strong></p>
                    <p>Count: {data.value}</p>
                    <p>{data.percentage}% of total</p>
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <Card className="rating-distribution-card loading">
                <CardContent className="loader-wrapper">
                    <CircularProgress size={24} className="loading-spinner" />
                    <Typography variant="body2" className="loading-text">Loading rating data...</Typography>
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="rating-distribution-card error">
                <CardContent className="no-data-message">
                    <Typography color="error" className="no-data-text">{error}</Typography>
                    <Button onClick={fetchRatingDistribution} className="retry-button">Retry</Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <>
            <CustomAlert
                message={error || ""}
                severity="error"
                isVisible={!!error}
                onClose={() => setError(null)}
            />

            <Card className="rating-distribution-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Tooltip title="Rating distribution by service type">
                                <Box className="icon-container">
                                    <StarIcon className="title-icon" />
                                </Box>
                            </Tooltip>
                            <Typography variant="subtitle1" className="title-text">
                                Rating Distribution
                            </Typography>
                            {totalResponses > 0 && (
                                <Typography variant="caption" className="total-responses">
                                    ({totalResponses} total responses)
                                </Typography>
                            )}
                        </Box>

                        <IconButton
                            size="small"
                            onClick={handleMenuClick}
                            className="menu-button"
                            aria-label="card menu"
                        >
                            <MoreVertIcon fontSize="small" className="menu-icon" />
                        </IconButton>

                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                            className="card-menu"
                        >
                            <MenuItem onClick={handleRefresh} className="menu-item">Refresh Data</MenuItem>
                            <MenuItem onClick={handleMenuClose} className="menu-item">View Details</MenuItem>
                        </Menu>
                    </Box>

                    <Box className="distribution-content">
                        <Box className="chart-container">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    {ratingData.length > 0 && (
                                        <Pie
                                            data={ratingData}
                                            dataKey="value"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={2}
                                            cornerRadius={8} 
                                            labelLine={false}
                                        >
                                            {ratingData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={entry.value > 0 ? entry.color : '#e0e0e0'}
                                                    stroke="#fff"
                                                />
                                            ))}
                                        </Pie>
                                    )}
                                    <Text
                                        x="50%"
                                        y="50%"
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        className="chart-center-text"
                                    >
                                        Service Type
                                    </Text>
                                    <RechartsTooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </Box>
                        
                        {ratingData.length > 0 ? (
                            <Box className="distribution-legend">
                                {ratingData.map((entry, index) => (
                                    <Box key={`legend-${index}`} className="legend-item">
                                        <Box 
                                            className="legend-dot" 
                                            style={{ 
                                                backgroundColor: entry.value > 0 ? entry.color : '#e0e0e0',
                                                opacity: entry.value > 0 ? 1 : 0.5
                                            }}
                                        />
                                        <Typography variant="caption" className="legend-text">
                                            {entry.name} ({entry.value})
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        ) : (
                            <Box className="no-data-message-legend-area">
                                <Typography variant="body2" className="no-data-text">
                                    No detailed rating data.
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default RatingDistributionCard;