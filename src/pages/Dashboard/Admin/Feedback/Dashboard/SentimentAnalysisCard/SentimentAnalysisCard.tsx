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
import SentimentSatisfiedOutlinedIcon from "@mui/icons-material/SentimentSatisfiedOutlined";
import {
    ResponsiveContainer,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    Radar,
    PolarRadiusAxis,
} from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./SentimentAnalysisCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface SentimentMetric {
    subject: string;
    value: number;
    fullMark: number;
}

interface SentimentAnalysisCardProps {
    branchId: number | null; 
    refreshData: boolean;
    setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
}

const CustomLabel = (props: any) => {
    const { x, y, value } = props;
    return (
        <text
            x={x}
            y={y - 10}
            textAnchor="middle"
            fill="#000"
            fontSize="10"
            fontWeight="600"
        >
            {value}
        </text>
    );
};

const CustomTick = (props: any) => {
    const { payload, x, y } = props;

    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fill="#000000B2"
            fontSize="12"
        >
            <tspan x={x} dy="0.3em">
                {payload.value}
            </tspan>
        </text>
    );
};

const SentimentAnalysisCard: React.FC<SentimentAnalysisCardProps> = ({
    branchId,
    refreshData,
    setRefreshData,
}) => {
    const [sentimentData, setSentimentData] = useState<SentimentMetric[]>([
        { subject: "Overall Satisfaction", value: 0, fullMark: 5 },
        { subject: "Likelihood to Recommend", value: 0, fullMark: 5 },
        { subject: "Perceived Value", value: 0, fullMark: 5 }
    ]);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<
        "error" | "warning" | "info" | "success"
    >("error");
    const [serviceFilter, setServiceFilter] = useState("pt_service");
    const [typeFilter, setTypeFilter] = useState("type");

    const showAlert = useCallback((
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    }, []);

    const fetchSentimentData = useCallback(() => {
        if (!branchId) return;

        setLoading(true);
        const params = new URLSearchParams({
            branchId: branchId.toString(),
            service: serviceFilter,
            type: typeFilter,
        });

        apiGet(`${API.GET_SENTIMENT_ANALYSIS_API}?${params}`)
            .then((response) => {
                if (response?.status?.code === 1000) {
                    const metrics = response.data.metrics || [
                        { subject: "Overall Satisfaction", value: 0, fullMark: 5 },
                        { subject: "Likelihood to Recommend", value: 0, fullMark: 5 },
                        { subject: "Perceived Value", value: 0, fullMark: 5 },
                    ];
                    setSentimentData(metrics);
                } else {
                    showAlert(
                        response?.status?.message || "Failed to load sentiment analysis",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Failed to fetch sentiment analysis data", "error");
            })
            .finally(() => {
                setLoading(false);
                setRefreshData(false); 
            });
    }, [branchId, serviceFilter, typeFilter, showAlert, setRefreshData]);

    useEffect(() => {
        fetchSentimentData();
    }, [fetchSentimentData, refreshData]);

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        const { name, value } = event.target;
        if (name === "serviceFilter") {
            setServiceFilter(value);
        } else if (name === "typeFilter") {
            setTypeFilter(value);
        }
    };

    if (loading) {
        return (
            <Card className="sentiment-analysis-card loading">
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
            <Card className="sentiment-analysis-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <SentimentSatisfiedOutlinedIcon className="title-icon" />
                            </Box>
                            <Typography variant="subtitle1" className="title-text">
                                Sentiment Analysis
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
                                <MenuItem value="pt_service">PT Service</MenuItem>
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
                            >
                                <MenuItem value="type">Type</MenuItem>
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
                    <Box className="radar-chart-container">
                        <Box className="radar-chart-inner">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart
                                    cx="45%"
                                    cy="60%"
                                    outerRadius="70%"
                                    data={sentimentData}
                                >
                                    <PolarGrid
                                        stroke="#00001A26"
                                        gridType="polygon"
                                        radialLines={true}
                                        polarRadius={[0, 20, 40, 60, 80, 100]}
                                    />
                                    <PolarAngleAxis dataKey="subject" tick={<CustomTick />} />
                                    <PolarRadiusAxis
                                        angle={90}
                                        domain={[0, 5]}
                                        axisLine={false}
                                        tick={{ fontSize: 8, fill: "#00000080" }}
                                        tickCount={6}
                                        tickFormatter={(value) => value.toString()}
                                    />
                                    <Radar
                                        name="Sentiment"
                                        dataKey="value"
                                        stroke="#FFAE4C"
                                        strokeWidth={2.5}
                                        fill="#FFAE4C99"
                                        fillOpacity={1}
                                        dot={{
                                            r: 4,
                                            fill: "#FFAE4C",
                                            strokeWidth: 2,
                                            stroke: "#FFF",
                                        }}
                                        label={<CustomLabel />}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        </Box>
                    </Box>
                    <Box className="bottom-legend">
                        <Box className="legend-dot" />
                        <Typography variant="caption">
                            Sentiment metrics based on ⭐ Rating
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default SentimentAnalysisCard;
