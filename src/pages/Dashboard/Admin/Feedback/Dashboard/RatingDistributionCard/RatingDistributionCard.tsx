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
 
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip } from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./RatingDistributionCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import distribution from'../../../../../../../src/assets/media/gif/distribution.gif'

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

const COLORS = ["#00C70A", "#3A86FF", "#FFAE4C", "#A162E8", "#FF5A5F", "#6c757d"];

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

    const formatLabel = useCallback((label: string): string => {
        return label
            .replace(/_/g, ' ')
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .split(' (')[0]
            .trim()
            .replace(/\b\w/g, s => s.toUpperCase());
    }, []);

    const fetchRatingDistribution = useCallback(() => {
        if (branchId === null || branchId === undefined || branchId <= 0) {
            setLoading(false);
            setRatingData([]);
            setTotalResponses(0);
            setRefreshData(false);
            setError(null);
            return;
        }

        setLoading(true);
        setError(null);

        const url = `${API.GET_RATING_DISTRIBUTION_API}?branchId=${branchId}`;
        apiGet(url)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    const apiData = response.data || {};
                    const total = Object.values(apiData).reduce((sum: number, val: any) => sum + Number(val), 0);
                    setTotalResponses(total);

                    const transformedData: RatingData[] = Object.entries(apiData)
                        .map(([key, value], index) => ({
                            name: formatLabel(key),
                            value: Number(value),
                            color: COLORS[index % COLORS.length],
                            percentage: total > 0 ? Math.round((Number(value) / total) * 100) : 0,
                        }))
                        .sort((a, b) => b.value - a.value);

                    setRatingData(transformedData);
                } else {
                    throw new Error(response?.status?.message || "Failed to load data");
                }
            })
            .catch((err) => {
                setError(err.message || "Failed to fetch rating distribution");
            })
            .finally(() => {
                setLoading(false);
                setRefreshData(false);
            });
    }, [branchId, setRefreshData, formatLabel]);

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
        if (active && payload?.length) {
            const data = payload[0].payload;
            return (
                <Box className="custom-tooltip">
                    <p><strong>{data.name}</strong></p>
                    <p>Count: {data.value}</p>
                    <p>{data.percentage}% of total</p>
                </Box>
            );
        }
        return null;
    };

    const renderCustomizedLabel = ({
        cx,
        cy,
        midAngle,
        innerRadius,
        outerRadius,
        percent,
    }: any) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
        const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

        return (
            <text
                x={x}
                y={y}
                fill="white"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12}
                fontWeight="bold"
            >
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };

    const renderCenterText = () => {
        return (
            <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#666"
                fontSize={14}
                fontWeight={500}
            >
                Service Types
            </text>
        );
    };

    const renderEmptyChart = () => {
        const emptyData = ratingData.length > 0
            ? ratingData.map(item => ({ ...item, value: 1 }))
            : [{ name: "No Data", value: 1, color: "#f5f5f5" }];

        return (
            <PieChart>
                <Pie
                    data={emptyData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={2}
                    cornerRadius={8}
                    labelLine={false}
                >
                    {emptyData.map((_entry, index) => (
                        <Cell
                            key={`empty-cell-${index}`}
                            fill="#f5f5f5"
                            stroke="#fff"
                            strokeWidth={1}
                        />
                    ))}
                </Pie>
                {renderCenterText()}
            </PieChart>
        );
    };

    if (loading) {
        return (
            <Card className="rating-distribution-card loading">
                <CardContent className="loader-wrapper">
                    <CircularProgress size={40} />
                   
                </CardContent>
            </Card>
        );
    }


    if (error) {
        return (
            <Card className="rating-distribution-card error">
                <CardContent className="no-data-message">
                    <Typography color="error">{error}</Typography>
                   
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
                                <img src={distribution} alt="distributionIcon" className="distribution-icon" />
                            </Box>
                             </Tooltip>
                            <Typography className="card-title" variant="subtitle1">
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
                            <MenuItem onClick={handleRefresh}>Refresh Data</MenuItem>
                            <MenuItem onClick={handleMenuClose}>View Details</MenuItem>
                        </Menu>
                    </Box>

                    <Box className="distribution-content">
                        <Box className="chart-container">
                            <ResponsiveContainer width="100%" height={240}>
                                {totalResponses > 0 ? (
                                    <PieChart>
                                        <Pie
                                            data={ratingData.filter(item => item.value > 0)}
                                            dataKey="value"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={80}
                                            outerRadius={110}
                                            paddingAngle={2}
                                            cornerRadius={8}
                                            label={renderCustomizedLabel}
                                            labelLine={false}
                                            startAngle={90}
                                            endAngle={-270}
                                        >
                                            {ratingData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={entry.color}
                                                    stroke="#fff"
                                                    strokeWidth={1}
                                                />
                                            ))}
                                        </Pie>
                                        {renderCenterText()}
                                        <RechartsTooltip content={<CustomTooltip />} />
                                    </PieChart>
                                ) : (
                                    renderEmptyChart()
                                )}
                            </ResponsiveContainer>
                        </Box>

                       
                        <Box className="distribution-legend">
                            {ratingData.map((entry, index) => (
                                <Box key={`legend-${index}`} className="legend-item">
                                    <Box
                                        className="legend-dot"
                                        style={{ backgroundColor: entry.color }}
                                    />
                                    <Typography variant="caption" className="legend-text">
                                        {entry.name} ({entry.value})
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default RatingDistributionCard;