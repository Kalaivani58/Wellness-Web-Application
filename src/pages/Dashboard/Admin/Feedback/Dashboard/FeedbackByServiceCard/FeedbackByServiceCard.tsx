import React, { useEffect, useState, useCallback } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    IconButton,
    Menu,
    MenuItem,
    CircularProgress,
    ToggleButtonGroup,
    ToggleButton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import BarChartIcon from "@mui/icons-material/BarChart";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./FeedbackByServiceCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface FeedbackByServiceCardProps {
    branchId: number | null;
    refreshData: boolean;
    setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
}

const FeedbackByServiceCard: React.FC<FeedbackByServiceCardProps> = ({
    branchId,
    refreshData,
   
}) => {
    const defaultServices = [
        { serviceType: "pt_session", name: "PT Session" },
        { serviceType: "classes", name: "Classes" },
        { serviceType: "events", name: "Events" },
        { serviceType: "competition", name: "Competition" },
    ];

    const colorsMap: Record<string, { color: string; lightColor: string }> = {
        pt_session: { color: "#FF5A5F", lightColor: "#FF5A5F4D" },
        classes: { color: "#00C70A", lightColor: "#00C70A4D" },
        events: { color: "#3A86FF", lightColor: "#3A86FF4D" },
        competition: { color: "#FFAE4C", lightColor: "#FFAE4C4D" },
    };

    const [feedbackByServiceData, setFeedbackByServiceData] = useState<
        { name: string; value: number; total: number; color: string; lightColor: string }[]
    >([]);
    const [viewMode, setViewMode] = useState<string>("#");
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

    const showAlert = useCallback(
        (message: string, severity: "error" | "warning" | "info" | "success") => {
            setIsAlertVisible(true);
            setAlertMessage(message);
            setAlertSeverity(severity);
        },
        []
    );

    const fetchFeedbackByService = () => {
        if (!branchId) {
           
            const fallbackData = defaultServices.map((service) => {
                const colors = colorsMap[service.serviceType];
                return {
                    name: service.name,
                    value: 0,
                    total: 0,
                    color: colors.color,
                    lightColor: colors.lightColor,
                };
            });
            setFeedbackByServiceData(fallbackData);
            return;
        }

        setLoading(true);

        apiGet(`${API.GET_FEEDBACK_BY_SERVICE_API}?branchId=${branchId}`)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    const apiData = response.data || [];
                    const mergedData = defaultServices.map((service) => {
                        const apiService = apiData.find(
                            (item: any) => item.serviceType === service.serviceType
                        );
                        const totalRequested = apiService?.totalRequested || 0;
                        const totalReceived = apiService?.totalReceived || 0;
                        const colors = colorsMap[service.serviceType];

                        return {
                            name: service.name,
                            value: totalReceived,
                            total: totalRequested,
                            color: colors.color,
                            lightColor: colors.lightColor,
                        };
                    });

                    setFeedbackByServiceData(mergedData);
                } else {
                    showAlert(
                        response?.status?.message || "Failed to fetch feedback by service",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Failed to fetch feedback by service", "error");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchFeedbackByService();
    }, [branchId, refreshData]); 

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

    const maxTotal = Math.max(...feedbackByServiceData.map((item) => item.total), 1);

    if (loading) {
        return (
            <Card className="metric-card2 service-card loading">
                <CardContent className="card-content">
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
                                <ToggleButton value="#" aria-label="numbers">#</ToggleButton>
                                <ToggleButton value="%" aria-label="percentage">%</ToggleButton>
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
                        {feedbackByServiceData.map((item) => {
                            const fillPercentage = item.total > 0 ? (item.value / item.total) * 100 : 0;
                            const trackWidth = item.total > 0 ? (item.total / maxTotal) * 100 : 100;

                            return (
                                <Box key={item.name} className="service-item">
                                    <Typography className="service-name">{item.name}</Typography>
                                    <Box className="service-bar-container">
                                        <Box
                                            className="service-bar-track"
                                            style={{
                                                width: `${trackWidth}%`,
                                                backgroundColor: item.lightColor,
                                            }}
                                        >
                                            <Box
                                                className="service-bar-fill"
                                                style={{
                                                    width: `${fillPercentage}%`,
                                                    backgroundColor: item.color,
                                                }}
                                            />
                                            <Typography className="service-value">
                                                {viewMode === "#" ? item.value : `${fillPercentage.toFixed(1)}%`}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Typography className="service-total">
                                        {item.total}
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default FeedbackByServiceCard;
