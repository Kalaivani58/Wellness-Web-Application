import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    IconButton,
    CircularProgress,
    FormControl,
    Select,
    SelectChangeEvent,
    MenuItem as MuiMenuItem,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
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

const typeOptionsMap: { [key: string]: string[] } = {
    pt_session: [
        "All",
        "Transformation",
        "Fat Loss / Weight Management",
        "Muscle Building",
        "Athletic Performance Training",
    ],
    classes: ["All", "Zumba", "Dance Fitness", "Aerobics"],
    survey: ["All"],
    wallet: ["All", "Wallet"],
    campaign: ["All"],
    offers: ["All", "Miscellaneous", "3 Months", "6 Months", "12 Months"],
    events: [
        "All",
        "Pongal",
        "New Year",
        "Yoga Day",
        "Slam Day",
        "Fitness Challenge",
    ],
};

const FeedbackAnalysisCard: React.FC<FeedbackAnalysisCardProps> = ({
    branchId,
    refreshData,
    setRefreshData,
}) => {
    const [feedbackData, setFeedbackData] = useState([
        { name: "Positive", value: 0, color: "positive" },
        { name: "Negative", value: 0, color: "negative" },
        { name: "Neutral", value: 0, color: "neutral" },
    ]);
    const [totalFeedback, setTotalFeedback] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

    const [serviceFilter, setServiceFilter] = useState("pt_session");
    const [typeFilter, setTypeFilter] = useState("all");
    const [, setAnchorEl] = useState<HTMLElement | null>(null);
    const [typeOptions, setTypeOptions] = useState(typeOptionsMap["pt_session"]);

    const showAlert = useCallback(
        (message: string, severity: "error" | "warning" | "info" | "success") => {
            setAlertMessage(message);
            setAlertSeverity(severity);
            setIsAlertVisible(true);
        },
        []
    );

    useEffect(() => {
        if (!branchId) return;

        setLoading(true);

        const params = new URLSearchParams();
        params.append("branchId", branchId.toString());
        params.append("serviceType", serviceFilter);
        if (typeFilter !== "all") {
            params.append("type", typeFilter);
        }

        apiGet(`${API.GET_SENTIMENT_COUNTS_API}?${params.toString()}`)
            .then((res) => {
                if (res?.status?.code === 1000) {
                    const newData = [
                        { name: "Positive", value: res.data.positive || 0, color: "positive" },
                        { name: "Negative", value: res.data.negative || 0, color: "negative" },
                        { name: "Neutral", value: res.data.neutral || 0, color: "neutral" },
                    ];
                    setFeedbackData(newData);
                    setTotalFeedback(newData[0].value + newData[1].value + newData[2].value);
                } else {
                    showAlert(
                        res?.status?.message || "Failed to load feedback analysis",
                        "error"
                    );
                }
            })
            .catch(() => {
                showAlert("Error fetching feedback analysis data", "error");
            })
            .finally(() => {
                setLoading(false);
                setRefreshData(false);
            });
    }, [branchId, serviceFilter, typeFilter, refreshData, showAlert, setRefreshData]);

    const handleServiceChange = (event: SelectChangeEvent<string>) => {
        const value = event.target.value;
        setServiceFilter(value);
        setTypeOptions(typeOptionsMap[value] || ["All"]);
        setTypeFilter("all");
    };

    const handleTypeChange = (event: SelectChangeEvent<string>) => {
        setTypeFilter(event.target.value);
    };

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };


    if (loading) {
        return (
            <Card className="feedback-analysis-card loading">
                <CardContent className="card-content loading-content">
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
                        <IconButton size="small" onClick={handleMenuClick}>
                            <MoreVertIcon fontSize="small" />
                        </IconButton>
                    </Box>

                    <Box className="filter-section">
                        <FormControl size="small" className="dropdown-control">
                            <Select
                                value={serviceFilter}
                                onChange={handleServiceChange}
                                className="dropdown"
                                displayEmpty
                            >
                                {Object.keys(typeOptionsMap).map((service) => (
                                    <MuiMenuItem key={service} value={service}>
                                        {service === 'pt_session' ? 'PT Service' : service.replace(/_/g, " ").split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                    </MuiMenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl size="small" className="dropdown-control">
                            <Select
                                value={typeFilter}
                                onChange={handleTypeChange}
                                className="dropdown"
                                disabled={typeOptions.length <= 1}
                                displayEmpty
                            >
                                {typeOptions.map((type) => (
                                    <MuiMenuItem key={type} value={type.toLowerCase()}>
                                        {type.toLowerCase() === 'all' ? 'Type' : type}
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
                                    <Box className="progress-bar-track">
                                        <Box
                                            className={`progress-bar-fill ${item.color}`}
                                            sx={{
                                                width:
                                                    totalFeedback > 0
                                                        ? `${(item.value / totalFeedback) * 100}%`
                                                        : "0%",
                                            }}
                                        />
                                    </Box>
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