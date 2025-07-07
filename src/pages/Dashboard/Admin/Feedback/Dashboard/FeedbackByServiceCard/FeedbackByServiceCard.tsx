import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    ToggleButtonGroup,
    ToggleButton,
    IconButton,
    Menu,
    MenuItem,
    CircularProgress,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import BarChartIcon from "@mui/icons-material/BarChart";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./FeedbackByServiceCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

const FeedbackByServiceCard = () => {
    const [feedbackByServiceData, setFeedbackByServiceData] = useState<
        { name: string; value: number; total: number; color: string; lightColor: string }[]
    >([]);
    const [viewMode, setViewMode] = useState<string>("#");
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<
        "error" | "warning" | "info" | "success"
    >("error");

    useEffect(() => {
        const fetchFeedbackByService = async () => {
            try {
                setLoading(true);
                const response = await apiGet(API.GET_FEEDBACK_BY_SERVICE_API); // API call
                console.log("Feedback by Service API Response:", response);

                if (response?.status?.code === 1000) {
                    setFeedbackByServiceData(response.data.services || []);
                } else {
                    showAlert(
                        response?.status?.message || "Failed to fetch feedback by service",
                        "error"
                    );
                }
            } catch (error) {
                console.error("Error fetching feedback by service:", error);
                showAlert("Failed to fetch feedback by service", "error");
            } finally {
                setLoading(false);
            }
        };

        fetchFeedbackByService();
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

    const handleToggleChange = (
        _event: React.MouseEvent<HTMLElement>,
        newValue: string | null
    ) => {
        if (newValue !== null) {
            setViewMode(newValue);
        }
    };

    const maxTotal = Math.max(...feedbackByServiceData.map(item => item.total), 1); 

    if (loading) {
        return (
            <Card className="metric-card service-card loading">
                <CircularProgress size={40} />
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
            <Card className="metric-card2 service-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <BarChartIcon className="title-icon" />
                            </Box>
                            <Typography variant="subtitle1" className="title-text">
                                Feedback by Service
                            </Typography>
                        </Box>
                        <Box className="card-controls">
                            <ToggleButtonGroup
                                value={viewMode}
                                exclusive
                                onChange={handleToggleChange}
                                className="toggle-group"
                                size="small"
                            >
                                <ToggleButton value="#" aria-label="numbers">
                                    #
                                </ToggleButton>
                                <ToggleButton value="%" aria-label="percentage">
                                    %
                                </ToggleButton>
                            </ToggleButtonGroup>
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
                    </Box>
                    <Box className="service-feedback-content">
                        {feedbackByServiceData.length === 0 ? (
                            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
                                No feedback data available.
                            </Typography>
                        ) : (
                            feedbackByServiceData.map((item) => {
                                const fillPercentage = (item.value / item.total) * 100;
                                const barWidth = (item.total / maxTotal) * 100;
                                const textPosition =
                                    fillPercentage > 85
                                        ? `${barWidth - 10}%`
                                        : `${fillPercentage + 3}%`;

                                return (
                                    <Box key={item.name} className="service-item">
                                        <Typography className="service-name">{item.name}</Typography>
                                        <Box className="service-bar-container">
                                            <Box
                                                className="service-bar-track"
                                                style={{
                                                    backgroundColor: item.lightColor,
                                                    width: `${barWidth}%`
                                                }}
                                            >
                                                <Box
                                                    className="service-bar-fill"
                                                    style={{
                                                        width: `${fillPercentage}%`,
                                                        backgroundColor: item.color,
                                                    }}
                                                />
                                                <Typography
                                                    className="service-value"
                                                    style={{
                                                        left: textPosition,
                                                        color: fillPercentage > 85 ? '#111827' : '#111827'
                                                    }}
                                                >
                                                    {viewMode === "#" ? item.value : `${fillPercentage.toFixed(1)}%`}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Typography className="service-total">{item.total}</Typography>
                                    </Box>
                                );
                            })
                        )}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default FeedbackByServiceCard;
