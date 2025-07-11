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
import dayjs from 'dayjs';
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
    total?: number;
}

// const toSnakeCase = (str: string) =>
//     str.replace(/\s+/g, "_").replace(/&/g, "and").toLowerCase();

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
    const [serviceFilterId, setServiceFilterId] = useState<number | ''>('');
    const [categoryFilterId, setCategoryFilterId] = useState<number | 'all'>('all');

    const showAlert = useCallback((message: string, severity: "error" | "warning" | "info" | "success") => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    }, []);

    const fetchServicesWithCategories = useCallback(() => {
        if (!branchId) {
            setAllServicesData([]);
            setServiceFilterId('');
            setAvailableCategories([]);
            setCategoryFilterId('all');
            return;
        }

        setLoading(true);
        apiGet(API.get_service_types_with_categories_api(branchId))
            .then((response) => {
                if (response?.status?.code === 1000 && Array.isArray(response.data)) {
                    setAllServicesData(response.data);
                    if (response.data.length > 0) {
                        const defaultServiceId = response.data[0].id;
                        setServiceFilterId(defaultServiceId);
                        setAvailableCategories(response.data[0].categories || []);
                    } else {
                        setServiceFilterId('');
                        setAvailableCategories([]);
                    }
                } else {
                    showAlert(response?.status?.message || "Failed to load service types", "error");
                    setAllServicesData([]);
                    setServiceFilterId('');
                    setAvailableCategories([]);
                }
                setCategoryFilterId('all');
            })
            .catch((error) => {
                console.error("Error fetching service types:", error);
                showAlert("Error fetching service types", "error");
                setAllServicesData([]);
                setServiceFilterId('');
                setAvailableCategories([]);
                setCategoryFilterId('all');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [branchId, showAlert]);

    const fetchFeedbackData = useCallback(() => {
        if (!branchId || !serviceFilterId) {
            setFeedbackData([
                { name: "Positive", value: 0, color: "positive" },
                { name: "Negative", value: 0, color: "negative" },
                { name: "Neutral", value: 0, color: "neutral" },
            ]);
            setTotalFeedback(0);
            return;
        }

        setLoading(true);

        const params = new URLSearchParams({
            branchId: branchId.toString(),
            serviceTypeId: serviceFilterId.toString(),
            month: (dayjs().month() + 1).toString(),
        });

        if (categoryFilterId !== 'all') {
            params.append('serviceCategoryIds', categoryFilterId.toString());
        }

        const url = `${API.GET_SENTIMENT_COUNTS_API}?${params.toString()}`;

        apiGet(url)
            .then((response) => {
                if (response?.status?.code === 1000 && response.data) {
                    const data = response.data as SentimentCountsResponse;
                    const updatedFeedback: FeedbackDataItem[] = [
                        { name: "Positive", value: data.positive || 0, color: "positive" },
                        { name: "Negative", value: data.negative || 0, color: "negative" },
                        { name: "Neutral", value: data.neutral || 0, color: "neutral" },
                    ];
                    setFeedbackData(updatedFeedback);
                    setTotalFeedback(data.total || 0);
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
    }, [branchId, serviceFilterId, categoryFilterId, showAlert, setRefreshData]);

    useEffect(() => {
        fetchServicesWithCategories();
    }, [branchId, fetchServicesWithCategories]);

    useEffect(() => {
        if (serviceFilterId) {
            fetchFeedbackData();
        }
    }, [serviceFilterId, categoryFilterId, refreshData, fetchFeedbackData]);

    const handleServiceChange = (event: SelectChangeEvent<number | ''>) => {
        const selectedServiceId = event.target.value as number | '';
        setServiceFilterId(selectedServiceId);
        const matchedService = allServicesData.find((s) => s.id === selectedServiceId);
        setAvailableCategories(matchedService?.categories || []);
        setCategoryFilterId("all");
    };

    const handleCategoryChange = (event: SelectChangeEvent<number | 'all'>) => {
        setCategoryFilterId(event.target.value as number | 'all');
    };

    if (loading && allServicesData.length === 0 && !serviceFilterId) {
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
                                value={serviceFilterId}
                                onChange={handleServiceChange}
                                displayEmpty
                                disabled={allServicesData.length === 0}
                            >
                                <MuiMenuItem value="" disabled>
                                    Select Service
                                </MuiMenuItem>
                                {allServicesData.map((service) => (
                                    <MuiMenuItem key={service.id} value={service.id}>
                                        {service.name}
                                    </MuiMenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl size="small" className="dropdown-control">
                            <Select
                                value={categoryFilterId}
                                onChange={handleCategoryChange}
                                disabled={!serviceFilterId || availableCategories.length === 0}
                                displayEmpty
                            >
                                <MuiMenuItem value="all">All</MuiMenuItem>
                                {availableCategories.map((category) => (
                                    <MuiMenuItem key={category.id} value={category.id}>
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