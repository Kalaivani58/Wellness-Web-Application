import React, { useState } from "react";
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
import SentimentSatisfiedOutlinedIcon from '@mui/icons-material/SentimentSatisfiedOutlined';
import StarIcon from '@mui/icons-material/Star';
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

const sentimentData = [
    { subject: 'Overall Satisfaction', value: 3.2, fullMark: 5 },

    { subject: 'Likelihood to Recommend', value: 4, fullMark: 5 },

    { subject: 'Perceived Value', value: 5, fullMark: 5 }
];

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
    const { payload, x, y, cx, cy } = props;

    // Calculate which label this is based on position
    const angle = Math.atan2(y - cy, x - cx) * 180 / Math.PI;

    let adjustedX = x;
    let adjustedY = y;
    let textAnchor = 'middle';

    // Adjust positioning based on the label
    if (payload.value === 'Overall Satisfaction') {
        // Top position - keep default
        adjustedY = y - 10;
    } else if (payload.value === 'Likelihood to Recommend') {
        // Bottom-right - move closer to chart
        // adjustedX = x - 10; // Move left
        adjustedY = y + 10;  // Move up slightly
        textAnchor = 'middle';
    } else if (payload.value === 'Perceived Value') {
        // Bottom-left - move closer to chart
        // adjustedX = x + 30; // Move right
        adjustedY = y + 10;  // Move up slightly
        textAnchor = 'middle';
    }

    return (
        <text
            x={adjustedX}
            y={adjustedY}
            textAnchor={textAnchor}
            fill="#000000B2"
            fontSize="12"
        >
            <tspan x={adjustedX} dy="0.3em">
                {payload.value}
            </tspan>
        </text>
    );
};

const SentimentAnalysisCard = () => {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");
    const [serviceFilter, setServiceFilter] = useState("pt_service");
    const [typeFilter, setTypeFilter] = useState("type");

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
        } else if (name === 'typeFilter') {
            setTypeFilter(value);
        }
    };

    if (loading) {
        return (
            <Card className="sentiment-analysis-card loading">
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
                        <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="45%" cy="60%" outerRadius="70%" data={sentimentData}>
                                    <PolarGrid stroke="#00001A26" gridType="polygon" radialLines={true} />
                                    <PolarAngleAxis dataKey="subject" tick={<CustomTick />} />
                                    <PolarRadiusAxis
                                        angle={90}
                                        domain={[0, 5]}
                                        axisLine={false}
                                        tick={{ fontSize: 8, fill: '#00000080' }}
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
                                        dot={{ r: 4, fill: '#FFAE4C', strokeWidth: 2, stroke: '#FFF' }}
                                        label={<CustomLabel />}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        </Box>
                    </Box>
                    <Box className="bottom-legend">
                        <Box className="legend-dot" />
                        <Typography variant="caption">
                            Sentiment metrics based on ⭐Rating
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default SentimentAnalysisCard;