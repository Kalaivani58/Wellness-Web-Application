import React, { useState, useEffect, useRef } from "react";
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
import StarIcon from "@mui/icons-material/Star";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./RatingDistributionCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface RatingData {
    name: string;
    value: number;
    color: string;
}

const colors = ["#FF5A5F", "#00C70A", "#3A86FF", "#FFAE4C"]; 

const RatingDistributionCard = () => {
    const [ratingDistributionData, setRatingDistributionData] = useState<RatingData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");
    const chartRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setLoading(true);

        apiGet(API.GET_RATING_DISTRIBUTION_API)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    const apiData = response.data || {};

                    const transformedData: RatingData[] = Object.keys(apiData).map((key, index) => ({
                        name: key.replace(/_/g, " ").toUpperCase(),
                        value: apiData[key],
                        color: colors[index % colors.length],
                    }));

                    setRatingDistributionData(transformedData);
                } else {
                    showAlert(
                        response?.status?.message || "Failed to load rating distribution",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Failed to fetch rating distribution", "error");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const showAlert = (
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    };

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const totalValue = ratingDistributionData.reduce((sum, item) => sum + item.value, 0);

    if (loading) {
        return (
            <Card className="rating-distribution-card loading">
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
            <Card className="rating-distribution-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <StarIcon className="title-icon" />
                            </Box>
                            <Typography variant="subtitle1" className="title-text">
                                Rating Distribution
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

                    <Box className="distribution-content">
                        <Box className="chart-container" ref={chartRef}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={ratingDistributionData}
                                        dataKey="value"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={80}
                                        stroke="#fff"
                                        isAnimationActive={false}
                                    >
                                        {ratingDistributionData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.color}
                                            />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>

                            <Box className="chart-center-text">
                                <Typography variant="subtitle2">
                                    Service
                                </Typography>
                                <Typography variant="subtitle2">
                                    Type
                                </Typography>
                            </Box>
                        </Box>

                        <Box className="distribution-legend">
                            {ratingDistributionData.map((item, index) => (
                                <Box key={index} className="legend-item">
                                    <Box
                                        className="legend-dot"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <Typography variant="caption">{item.name}</Typography>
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
