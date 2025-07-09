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
    Select,
    FormControl,
    SelectChangeEvent,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./FeedbackAnalysisCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

const typeOptionsMap: { [key: string]: string[] } = {
    pt_session: [
        'All',
        'Transformation',
        'Fat Loss / Weight Management',
        'Muscle Building',
        'Athletic Performance Training',
    ],
    classes: ['All', 'Zumba', 'Dance Fitness', 'Aerobics'],
    survey: ['All'],
    wallet: ['All', 'Wallet'],
    campaign: ['All'],
    offers: ['All', 'Miscellaneous', '3 Months', '6 Months', '12 Months'],
    events: [
        'All',
        'Pongal',
        'New Year',
        'Yoga Day',
        'Slam Day',
        'Fitness Challenge',
    ],
};

const FeedbackAnalysisCard = () => {
    const [feedbackAnalysisData, setFeedbackAnalysisData] = useState([
        { name: "Positive", value: 0, color: "#00C70A" },
        { name: "Negative", value: 0, color: "#FF5A5F" },
        { name: "Neutral", value: 0, color: "#FFAE4C" },
    ]);
    const [totalFeedback, setTotalFeedback] = useState(0);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");
    const [serviceFilter, setServiceFilter] = useState("pt_session");
    const [typeFilter, setTypeFilter] = useState("all");
    const [currentTypeOptions, setCurrentTypeOptions] = useState<string[]>(typeOptionsMap.pt_session);

    const showAlert = useCallback((
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setAlertMessage(message);
        setAlertSeverity(severity);
        setIsAlertVisible(true);
    }, []);

    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams();
        params.append('serviceType', serviceFilter);
        if (typeFilter !== 'all') {
            params.append('type', typeFilter);
        }

        apiGet(`${API.GET_SENTIMENT_COUNTS_API}?${params.toString()}`)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    const newData = [
                        { name: "Positive", value: response.data.positive || 0, color: "#00C70A" },
                        { name: "Negative", value: response.data.negative || 0, color: "#FF5A5F" },
                        { name: "Neutral", value: response.data.neutral || 0, color: "#FFAE4C" },
                    ];
                    setFeedbackAnalysisData(newData);
                    setTotalFeedback(newData.reduce((sum, item) => sum + item.value, 0));
                } else {
                    showAlert(
                        response?.status?.message || "Failed to load feedback analysis",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Error fetching feedback analysis data", "error");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [serviceFilter, typeFilter, showAlert]);

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        const { name, value } = event.target;
        if (name === 'serviceFilter') {
            setServiceFilter(value);
            const newTypeOptions = typeOptionsMap[value] || ['all'];
            setCurrentTypeOptions(newTypeOptions);
            setTypeFilter('all');
        } else if (name === 'typeFilter') {
            setTypeFilter(value);
        }
    };

    if (loading) {
        return (
            <Card className="feedback-analysis-card loading">
                <CircularProgress />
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
            <Card className="feedback-analysis-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <LightbulbOutlinedIcon className="title-icon" />
                            </Box>
                            <Typography variant="subtitle1" className="title-text">
                                Feedback Analysis
                            </Typography>
                        </Box>
                        <IconButton
                            size="small"
                            onClick={handleMenuClick}
                            className="menu-button"
                        >
                            <MoreVertIcon fontSize="small" />
                        </IconButton>
                    </Box>
                    <Box className="filter-controls">
                        <FormControl size="small" className="filter-select">
                            <Select
                                value={serviceFilter}
                                onChange={handleFilterChange}
                                name="serviceFilter"
                            >
                                <MenuItem value="pt_session">PT Service</MenuItem>
                                <MenuItem value="classes">Classes</MenuItem>
                                <MenuItem value="survey">Survey</MenuItem>
                                <MenuItem value="wallet">Wallet</MenuItem>
                                <MenuItem value="campaign">Campaign</MenuItem>
                                <MenuItem value="offers">Offers</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl size="small" className="filter-select">
                            <Select
                                value={typeFilter}
                                onChange={handleFilterChange}
                                name="typeFilter"
                                disabled={currentTypeOptions.length <= 1}
                            >
                                {currentTypeOptions.map(option => (
                                    <MenuItem key={option} value={option.toLowerCase()}>{option}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                    >
                        <MenuItem onClick={handleMenuClose}>Settings</MenuItem>
                    </Menu>
                    <Box className="analysis-content">
                        {feedbackAnalysisData.map((item) => (
                            <Box key={item.name} className="feedback-item">
                                <Box className="item-header">
                                    <Typography variant="body2" className="item-name">{item.name}</Typography>
                                    <Typography variant="body2" className="item-value">{item.value}</Typography>
                                </Box>
                                <Box className="progress-bar-container">
                                    <Box
                                        className="progress-bar-fill"
                                        style={{
                                            width: `${totalFeedback > 0 ? (item.value / totalFeedback) * 100 : 0}%`
                                        }}
                                        data-color={item.color.toLowerCase().replace('#', '')}
                                    />
                                </Box>
                            </Box>
                        ))}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default FeedbackAnalysisCard;