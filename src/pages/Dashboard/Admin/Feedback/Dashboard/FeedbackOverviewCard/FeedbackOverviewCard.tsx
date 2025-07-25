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
import { Send, CheckCircleOutline } from "@mui/icons-material";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./FeedbackOverviewCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";
import overview from'../../../../../../../src/assets/media/gif/overview.gif'

interface FeedbackOverviewCardProps {
    branchId: number | null;
    refreshData: boolean;
    setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
}

const FeedbackOverviewCard: React.FC<FeedbackOverviewCardProps> = ({
    branchId,
    refreshData,
    setRefreshData
}) => {
    const [overviewData, setOverviewData] = useState({
        totalRequested: 0,
        totalReceived: 0,
        responseRate: 0.0
    });
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<
        "error" | "warning" | "info" | "success"
    >("error");

    const showAlert = useCallback((
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    }, []);

    const fetchOverviewData = useCallback(() => {
        if (!branchId) return;

        setLoading(true);
        const params = new URLSearchParams({ branchId: branchId.toString() });

        apiGet(`${API.GET_FEEDBACK_OVERVIEW_API}?${params}`)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    setOverviewData({
                        totalRequested: response.data.totalRequested,
                        totalReceived: response.data.totalReceived,
                        responseRate: response.data.responseRate
                    });
                } else {
                    showAlert(
                        response?.status?.message || "Failed to load feedback overview",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Failed to fetch feedback overview data", "error");
            })
            .finally(() => {
                setLoading(false);
                setRefreshData(false);
            });
    }, [branchId, showAlert, setRefreshData]);

    useEffect(() => {
        fetchOverviewData();
    }, [fetchOverviewData, refreshData]);

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    if (loading) {
        return (
            <Card className="metric-card1 overview-card loading">
                <CardContent>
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
            <Card className="metric-card1 overview-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <img src={overview} alt="overview Icon" className="overview-icon" />
                            </Box>
                            <Typography className="card-title" variant="subtitle1">
                               Feedback Overview
                            </Typography>
                        </Box>
                        <Box className="card-controls">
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
                    <Box className="overview-content">
                        <Box className="overview-metrics">
                            <Box className="metric-item">
                                <Box className="metric-item-header">
                                    <Send className="metric-icon blue-icon" />
                                    <Typography className="metric-label">
                                        Total Feedback Requested
                                    </Typography>
                                </Box>
                                <Typography className="metric-value">
                                    {overviewData.totalRequested}
                                </Typography>
                            </Box>
                            <Box className="metric-item">
                                <Box className="metric-item-header">
                                    <CheckCircleOutline className="metric-icon received" />
                                    <Typography className="metric-label">
                                        Total Feedback Received
                                    </Typography>
                                </Box>
                                <Typography className="metric-value">
                                    {overviewData.totalReceived}
                                </Typography>
                            </Box>
                        </Box>
                        <Box className="overview-chart">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={[{ value: 100 }]}
                                        dataKey="value"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={60}
                                        fill="#E5E7EB"
                                        startAngle={300}
                                        endAngle={600}
                                        isAnimationActive={false}
                                        cornerRadius={6}
                                    />
                                    <Pie
                                        data={[{ value: overviewData.responseRate }]}
                                        dataKey="value"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={60}
                                        startAngle={600 - (overviewData.responseRate / 100) * 300}
                                        endAngle={600}
                                        isAnimationActive={false}
                                        cornerRadius={6}
                                    >
                                        <Cell fill="#00C70A" stroke="none" />
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <Box className="chart-center-text">
                                <Typography variant="caption">Feedback</Typography>
                                <Typography variant="caption" className="second-line">
                                    Response Rate
                                </Typography>
                                <Typography variant="h6" className="response-rate">
                                    {overviewData.responseRate.toFixed(1)}%
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default FeedbackOverviewCard;
