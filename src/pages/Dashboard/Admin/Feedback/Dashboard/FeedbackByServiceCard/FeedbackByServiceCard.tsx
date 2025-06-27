import React, { useState } from "react";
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

const feedbackByServiceData = [
    { name: "PT Session", value: 300, total: 500, color: "#FF5A5F", lightColor: "#FF5A5F4D" },
    { name: "Classes", value: 190, total: 300, color: "#00C70A", lightColor: "#00C70A4D" },
    { name: "Events", value: 80, total: 200, color: "#3A86FF", lightColor: "#3A86FF4D" },
    { name: "Competition", value: 120, total: 200, color: "#FFAE4C", lightColor: "#FFAE4C4D" },
];

const FeedbackByServiceCard = () => {
    const [viewMode, setViewMode] = useState<string>("#");
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<
        "error" | "warning" | "info" | "success"
    >("error");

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

    // Calculate the maximum total for proportional bar widths
    const maxTotal = Math.max(...feedbackByServiceData.map(item => item.total));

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
                        {feedbackByServiceData.map((item) => {
                            const fillPercentage = (item.value / item.total) * 100;
                            const barWidth = (item.total / maxTotal) * 100;
                            // Calculate text position: if fill is too wide, put text at the end of the bar
                            const textPosition = fillPercentage > 85 ?
                                `${barWidth - 10}%` : // Position near end if bar is almost full
                                `${fillPercentage + 3}%`; // Position after fill with small gap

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
                                                {item.value}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Typography className="service-total">{item.total}</Typography>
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