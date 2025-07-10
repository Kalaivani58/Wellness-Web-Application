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
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./RatingsByCategoryCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface RatingCategoryData {
    name: string;
    Service: number;
    Employee: number;
    Sentiment: number;
}

interface RatingsByCategoryCardProps {
    branchId: number | null;
    refreshData: boolean;
    setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
}

const categoryColors = {
    Service: '#7086FD',
    Employee: '#6FD195',
    Sentiment: '#FFAE4C'
};

const fallbackData: RatingCategoryData[] = [
    { name: 'PT Session', Service: 0, Employee: 0, Sentiment: 0 },
    { name: 'Classes', Service: 0, Employee: 0, Sentiment: 0 },
    { name: 'Competition', Service: 0, Employee: 0, Sentiment: 0 },
    { name: 'Events', Service: 0, Employee: 0, Sentiment: 0 },
];

const RatingsByCategoryCard: React.FC<RatingsByCategoryCardProps> = ({
    branchId,
    refreshData,
    setRefreshData,
}) => {
    const [ratingsByCategoryData, setRatingsByCategoryData] = useState<RatingCategoryData[]>(fallbackData);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

    const showAlert = useCallback((
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    }, []);

    const fetchRatingsData = useCallback(() => {
        if (!branchId) return;

        setLoading(true);
        const params = new URLSearchParams({ branchId: branchId.toString() });

        apiGet(`${API.GET_CATEGORY_WISE_RATINGS_API}?${params}`)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    const data = Array.isArray(response.data)
                        ? response.data
                        : Array.isArray(response.data?.categories)
                            ? response.data.categories
                            : null;

                    if (data && data.length > 0) {
                        setRatingsByCategoryData(data);
                    } else {
                        setRatingsByCategoryData(fallbackData);
                    }
                } else {
                    showAlert(response?.status?.message || "Failed to load ratings by category", "error");
                    setRatingsByCategoryData(fallbackData);
                }
            })
            .catch(() => {
                showAlert("Failed to fetch ratings by category", "error");
                setRatingsByCategoryData(fallbackData);
            })
            .finally(() => {
                setLoading(false);
                setRefreshData(false); 
            });
    }, [branchId, showAlert, setRefreshData]);

    useEffect(() => {
        fetchRatingsData();
    }, [fetchRatingsData, refreshData]);

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    if (loading) {
        return (
            <Card className="ratings-by-category-card loading">
                <CardContent className="loader-wrapper">
                    <CircularProgress size={40} />
                </CardContent>
            </Card>
        );
    }

    return (
        <>
            <CustomAlert
                message={alertMessage}
                severity={alertSeverity}
                isVisible={isAlertVisible}
                onClose={() => setIsAlertVisible(false)}
            />
            <Card className="ratings-by-category-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <FormatListBulletedIcon className="title-icon" />
                            </Box>
                            <Typography variant="subtitle1" className="title-text">
                                Ratings by Category
                            </Typography>
                        </Box>
                        <IconButton
                            size="small"
                            onClick={handleMenuClick}
                            className="menu-button"
                        >
                            <MoreVertIcon fontSize="small" />
                        </IconButton>
                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                        >
                            <MenuItem onClick={handleMenuClose}>Settings</MenuItem>
                        </Menu>
                    </Box>
                    <Box className="category-ratings-chart">
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart
                                data={ratingsByCategoryData}
                                layout="vertical"
                                margin={{ top: 5, right: 20, left: 0, bottom: 40 }}
                                barGap={3}
                                barCategoryGap={"70%"}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={false} />
                                <XAxis
                                    type="number"
                                    domain={[0, 5]}
                                    ticks={[1, 2, 3, 4, 5]}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={({ x, y }) => (
                                        <text x={x} y={y + 15} textAnchor="middle" fontSize="1rem">
                                            ⭐
                                        </text>
                                    )}
                                />
                                <YAxis type="category" dataKey="name" axisLine={true} tickLine={false} width={80} />
                                <Tooltip cursor={{ fill: 'rgba(238, 240, 242, 0.5)' }} />
                                <Bar dataKey="Service" fill={categoryColors.Service} barSize={8} radius={[0, 5, 5, 0]} />
                                <Bar dataKey="Employee" fill={categoryColors.Employee} barSize={8} radius={[0, 5, 5, 0]} />
                                <Bar dataKey="Sentiment" fill={categoryColors.Sentiment} barSize={8} radius={[0, 5, 5, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                        <Box className="category-legend">
                            {Object.entries(categoryColors).map(([name, color]) => (
                                <Box key={name} className="legend-item">
                                    <Box className="legend-dot" style={{ backgroundColor: color }} /> {name}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default RatingsByCategoryCard;
