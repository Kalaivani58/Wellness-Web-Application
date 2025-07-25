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
import sentiment from'../../../../../../../src/assets/media/gif/sentiment.gif'

interface SentimentMetric {
    subject: string;
    value: number;
    fullMark: number;
}

interface ServiceCategory {
    id: number;
    name: string;
    categories: { id: number; name: string }[];
}

interface SentimentAnalysisCardProps {
    branchId: number | null;
    refreshData: boolean;
    setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
}


const toSnakeCase = (str: string) => {
    return str
        .replace(/\s+/g, "_") 
        .replace(/&/g, "and") 
        .toLowerCase(); 
};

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

  
    const [allServicesData, setAllServicesData] = useState<ServiceCategory[]>([]); 
    const [availableCategories, setAvailableCategories] = useState<{ id: number; name: string }[]>([]); 
    
    const [serviceFilter, setServiceFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("all"); 

    const showAlert = useCallback((
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    }, []);

    
    useEffect(() => {
        if (!branchId) {
            setAllServicesData([]);
            setServiceFilter("");
            setAvailableCategories([]);
            setTypeFilter("all");
            return;
        }

        setLoading(true);
        try {
    
            apiGet(API.get_service_types_with_categories_api(branchId))
                .then((res) => {
                    if (res?.status?.code === 1000 && Array.isArray(res.data)) {
                        setAllServicesData(res.data);
                        if (res.data.length > 0) {
                            const defaultService = res.data[0].name;
                            setServiceFilter(defaultService);
                            setAvailableCategories(res.data[0].categories);
                            setTypeFilter("all"); 
                        } else {
                            setServiceFilter("");
                            setAvailableCategories([]);
                            setTypeFilter("all");
                        }
                    } else {
                        showAlert("Failed to load service and category types", "error");
                        setAllServicesData([]);
                        setServiceFilter("");
                        setAvailableCategories([]);
                        setTypeFilter("all");
                    }
                })
                .catch((error) => {
                    console.error("Error fetching service and category types (Promise caught):", error);
                    showAlert("Error fetching service and category types", "error");
                    setAllServicesData([]);
                    setServiceFilter("");
                    setAvailableCategories([]);
                    setTypeFilter("all");
                })
                .finally(() => {
                    setLoading(false);
                });
        } catch (syncError: any) { 
            console.error("Synchronous error calling get_service_types_with_categories_api:", syncError);
            showAlert(`API Function Error (Service Types): ${syncError.message}`, "error");
            setAllServicesData([]);
            setServiceFilter("");
            setAvailableCategories([]);
            setTypeFilter("all");
            setLoading(false);
        }
    }, [branchId, showAlert]);


    const fetchSentimentData = useCallback(() => {
        
        if (!branchId || !serviceFilter || allServicesData.length === 0) {
            
            setSentimentData([
                { subject: "Overall Satisfaction", value: 0, fullMark: 5 },
                { subject: "Likelihood to Recommend", value: 0, fullMark: 5 },
                { subject: "Perceived Value", value: 0, fullMark: 5 }
            ]);
            return; 
        }

        setLoading(true);
        const params = new URLSearchParams({
            branchId: branchId.toString(),
      
            service: toSnakeCase(serviceFilter), 
    
            type: typeFilter !== "all" ? toSnakeCase(typeFilter) : "", 
        });

        try {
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
                .catch((error) => {
                    console.error("Error fetching sentiment analysis data (Promise caught):", error);
                    showAlert("Failed to fetch sentiment analysis data", "error");
                })
                .finally(() => {
                    setLoading(false);
                    setRefreshData(false); 
                });
        } catch (syncError: any) { 
            console.error("Synchronous error calling GET_SENTIMENT_ANALYSIS_API:", syncError);
            showAlert(`API Function Error (Sentiment Analysis): ${syncError.message}`, "error");
            setSentimentData([
                { subject: "Overall Satisfaction", value: 0, fullMark: 5 },
                { subject: "Likelihood to Recommend", value: 0, fullMark: 5 },
                { subject: "Perceived Value", value: 0, fullMark: 5 }
            ]);
            setLoading(false);
            setRefreshData(false);
        }
    }, [branchId, serviceFilter, typeFilter, allServicesData, showAlert, setRefreshData]);

    useEffect(() => {
        fetchSentimentData();
    }, [fetchSentimentData, refreshData]);

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleServiceChange = (event: SelectChangeEvent<string>) => {
        const selectedServiceName = event.target.value;
        setServiceFilter(selectedServiceName);

        const selectedService = allServicesData.find(service => service.name === selectedServiceName);
        if (selectedService) {
            setAvailableCategories(selectedService.categories);
        } else {
            setAvailableCategories([]);
        }
        setTypeFilter("all"); 
    };

    const handleTypeChange = (event: SelectChangeEvent<string>) => {
        setTypeFilter(event.target.value);
    };

    if (loading && allServicesData.length === 0) { 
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
                                <img src={sentiment} alt="sentiment Icon" className="sentiment-icon" />
                            </Box>
                            <Typography className="card-title" variant="subtitle1">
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
                                onChange={handleServiceChange}
                                name="serviceFilter"
                                displayEmpty
                                disabled={allServicesData.length === 0 && !loading}
                            >
                                <MenuItem value="" disabled>
                                    Select Service
                                </MenuItem>
                                {allServicesData.map((service) => (
                                    <MenuItem key={service.id} value={service.name}>
                                        {service.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                      
                        <FormControl size="small" className="filter-select">
                            <Select
                                value={typeFilter}
                                onChange={handleTypeChange}
                                name="typeFilter"
                                disabled={!serviceFilter || availableCategories.length === 0 || (loading && allServicesData.length === 0)}
                                displayEmpty
                            >
                                <MenuItem value="all">All</MenuItem>
                                {availableCategories.map((category) => (
                                    <MenuItem key={category.id} value={category.name}>
                                        {category.name}
                                    </MenuItem>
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