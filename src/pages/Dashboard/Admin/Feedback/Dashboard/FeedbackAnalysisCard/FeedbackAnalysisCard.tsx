import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    CircularProgress,
    FormControl,
    Select,
    SelectChangeEvent,
    MenuItem as MuiMenuItem,
} from "@mui/material";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./FeedbackAnalysisCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface FeedbackAnalysisCardProps {
    branchId: number | null;
    refreshData: boolean;
    setRefreshData: React.Dispatch<React.SetStateAction<boolean>>;
}

interface ServiceCategory {
    id: number;
    name: string;
    categories: { id: number; name: string }[];
}

interface FeedbackDataItem {
    name: string;
    value: number;
    color: "positive" | "negative" | "neutral";
}

interface SentimentCountsResponse {
    positive?: number;
    negative?: number;
    neutral?: number;
}

const toSnakeCase = (str: string) =>
    str.replace(/\s+/g, "_").replace(/&/g, "and").toLowerCase();

const FeedbackAnalysisCard: React.FC<FeedbackAnalysisCardProps> = ({
    branchId,
    refreshData,
    setRefreshData,
}) => {
    const [feedbackData, setFeedbackData] = useState<FeedbackDataItem[]>([
        { name: "Positive", value: 0, color: "positive" },
        { name: "Negative", value: 0, color: "negative" },
        { name: "Neutral", value: 0, color: "neutral" },
    ]);
    const [totalFeedback, setTotalFeedback] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

    const [allServicesData, setAllServicesData] = useState<ServiceCategory[]>([]);
    const [availableCategories, setAvailableCategories] = useState<{ id: number; name: string }[]>([]);
    const [serviceFilter, setServiceFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");

    const showAlert = useCallback((message: string, severity: "error" | "warning" | "info" | "success") => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    }, []);

    const fetchServicesWithCategories = useCallback(() => {
        if (!branchId) {
            setAllServicesData([]);
            setServiceFilter("");
            setAvailableCategories([]);
            setTypeFilter("all");
            return;
        }

        setLoading(true);
        apiGet(API.get_service_types_with_categories_api(branchId))
            .then((response) => {
                if (response?.status?.code === 1000 && Array.isArray(response.data)) {
                    setAllServicesData(response.data);
                    if (response.data.length > 0) {
                        const defaultService = response.data[0].name;
                        setServiceFilter(defaultService);
                        setAvailableCategories(response.data[0].categories || []);
                    } else {
                        setServiceFilter("");
                        setAvailableCategories([]);
                    }
                } else {
                    showAlert(response?.status?.message || "Failed to load service types", "error");
                    setAllServicesData([]);
                    setServiceFilter("");
                    setAvailableCategories([]);
                }
                setTypeFilter("all");
            })
            .catch((error) => {
                console.error("Error fetching service types:", error);
                showAlert("Error fetching service types", "error");
                setAllServicesData([]);
                setServiceFilter("");
                setAvailableCategories([]);
                setTypeFilter("all");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [branchId, showAlert]);

    const fetchFeedbackData = useCallback(() => {
        if (!branchId || !serviceFilter || allServicesData.length === 0) {
            setFeedbackData([
                { name: "Positive", value: 0, color: "positive" },
                { name: "Negative", value: 0, color: "negative" },
                { name: "Neutral", value: 0, color: "neutral" },
            ]);
            setTotalFeedback(0);
            return;
        }

        setLoading(true);

        const params: Record<string, string> = {
            branchId: branchId.toString(),
            serviceType: toSnakeCase(serviceFilter),
        };

        if (typeFilter !== "all") {
            params.type = toSnakeCase(typeFilter);
        }

        apiGet(API.GET_SENTIMENT_COUNTS_API, params)
            .then((response) => {
                if (response?.status?.code === 1000 && response.data) {
                    const data = response.data as SentimentCountsResponse;
                    const updatedFeedback: FeedbackDataItem[] = [
                        { name: "Positive", value: data.positive || 0, color: "positive" },
                        { name: "Negative", value: data.negative || 0, color: "negative" },
                        { name: "Neutral", value: data.neutral || 0, color: "neutral" },
                    ];
                    setFeedbackData(updatedFeedback);
                    setTotalFeedback(updatedFeedback.reduce((sum, item) => sum + item.value, 0));
                } else {
                    showAlert(response?.status?.message || "No feedback data available", "warning");
                    setFeedbackData([
                        { name: "Positive", value: 0, color: "positive" },
                        { name: "Negative", value: 0, color: "negative" },
                        { name: "Neutral", value: 0, color: "neutral" },
                    ]);
                    setTotalFeedback(0);
                }
            })
            .catch((error) => {
                console.error("Error fetching feedback data:", error);
                showAlert("Error fetching feedback data", "error");
                setFeedbackData([
                    { name: "Positive", value: 0, color: "positive" },
                    { name: "Negative", value: 0, color: "negative" },
                    { name: "Neutral", value: 0, color: "neutral" },
                ]);
                setTotalFeedback(0);
            })
            .finally(() => {
                setLoading(false);
                setRefreshData(false);
            });
    }, [branchId, serviceFilter, typeFilter, allServicesData, showAlert, setRefreshData]);

    useEffect(() => {
        fetchServicesWithCategories();
    }, [branchId, fetchServicesWithCategories]);

    useEffect(() => {
        if (serviceFilter || (branchId && allServicesData.length > 0 && serviceFilter === "")) {
            fetchFeedbackData();
        }
    }, [serviceFilter, typeFilter, refreshData, fetchFeedbackData, branchId, allServicesData.length]);

    const handleServiceChange = (event: SelectChangeEvent<string>) => {
        const selectedServiceName = event.target.value;
        setServiceFilter(selectedServiceName);
        const matchedService = allServicesData.find((s) => s.name === selectedServiceName);
        setAvailableCategories(matchedService?.categories || []);
        setTypeFilter("all");
    };

    const handleTypeChange = (event: SelectChangeEvent<string>) => {
        setTypeFilter(event.target.value);
    };

    if (loading && allServicesData.length === 0 && !serviceFilter) {
        return (
            <Card className="feedback-analysis-card loading">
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
                    </Box>
                    <Box className="filter-section">
                        <FormControl size="small" className="dropdown-control">
                            <Select
                                value={serviceFilter}
                                onChange={handleServiceChange}
                                displayEmpty
                                disabled={allServicesData.length === 0}
                            >
                                <MuiMenuItem value="" disabled>
                                    Select Service
                                </MuiMenuItem>
                                {allServicesData.map((service) => (
                                    <MuiMenuItem key={service.id} value={service.name}>
                                        {service.name}
                                    </MuiMenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl size="small" className="dropdown-control">
                            <Select
                                value={typeFilter}
                                onChange={handleTypeChange}
                                disabled={!serviceFilter || availableCategories.length === 0}
                                displayEmpty
                            >
                                <MuiMenuItem value="all">All Categories</MuiMenuItem>
                                {availableCategories.map((category) => (
                                    <MuiMenuItem key={category.id} value={category.name}>
                                        {category.name}
                                    </MuiMenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                    <Box className="analysis-content">
                        {feedbackData.map((item) => (
                            <Box key={item.name} className="feedback-item">
                                <Box className="item-header">
                                    <Typography className="item-name">{item.name}</Typography>
                                    <Typography className="item-value">{item.value}</Typography>
                                </Box>
                                <Box className="progress-bar-container">
                                    <Box
                                        className={`progress-bar-fill ${item.color}`}
                                        style={{
                                            width:
                                                totalFeedback > 0
                                                    ? `${(item.value / totalFeedback) * 100}%`
                                                    : "0%",
                                        }}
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