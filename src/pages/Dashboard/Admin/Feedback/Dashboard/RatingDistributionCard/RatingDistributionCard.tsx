import React, { useState, useRef, useEffect } from "react";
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
import MoreVertIcon from "@mui/icons-material/MoreVert";
import StarIcon from "@mui/icons-material/Star";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./RatingDistributionCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface RatingData {
    name: string;
    value: number;
    color: string;
}

const lightenColor = (color: string, percent: number) => {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = ((num >> 8) & 0x00ff) + amt;
    const B = (num & 0x0000ff) + amt;
    return (
        "#" +
        (
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        )
            .toString(16)
            .slice(1)
    );
};

const RatingDistributionCard = () => {
    const [ratingDistributionData, setRatingDistributionData] = useState<RatingData[]>([]);
    const [dataWithRadius, setDataWithRadius] = useState<
        { name: string; value: number; color: string; outerRadius: number }[]
    >([]);
    const [totalValue, setTotalValue] = useState(0);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
    const chartRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchRatingDistribution = async () => {
            try {
                setLoading(true);
                const response = await apiGet(API.GET_RATING_DISTRIBUTION_API); // API call
                console.log("Rating Distribution API Response:", response);

                if (Array.isArray(response?.data)) {
                    const newData: RatingData[] = response.data;
                    setRatingDistributionData(newData);

                
                    const MIN_RADIUS = 60;
                    const MAX_RADIUS = 80;
                    const values = newData.map(d => d.value);
                    const minValue = Math.min(...values);
                    const maxValue = Math.max(...values);
                    const calculatedData = newData.map(entry => {
                        const valueRange = maxValue - minValue;
                        const radiusRange = MAX_RADIUS - MIN_RADIUS;
                        const outerRadius =
                            valueRange === 0
                                ? MIN_RADIUS
                                : MIN_RADIUS + ((entry.value - minValue) / valueRange) * radiusRange;
                        return { ...entry, outerRadius };
                    });

                    setDataWithRadius(calculatedData);
                    setTotalValue(newData.reduce((sum, entry) => sum + entry.value, 0));
                } else {
                    showAlert("Invalid response format for rating distribution", "error");
                    setRatingDistributionData([]);
                }
            } catch (error) {
                console.error("Error fetching rating distribution:", error);
                showAlert("Failed to fetch rating distribution", "error");
            } finally {
                setLoading(false);
            }
        };

        fetchRatingDistribution();
    }, []);

    const showAlert = (
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    };

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (
                chartRef.current &&
                !chartRef.current.contains(e.target as Node)
            ) {
                setSelectedIndex(null);
                setTooltipPos(null);
            }
        };
        if (selectedIndex !== null) {
            document.addEventListener("mousedown", handleClick);
        }
        return () => document.removeEventListener("mousedown", handleClick);
    }, [selectedIndex]);

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const getAverage = (value: number) => Math.max(1, Math.round(value / 40));

    if (loading) {
        return (
            <Card className="metric-card3 rating-distribution-card loading">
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
            <Card className="rating-distribution-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <StarIcon className="title-icon" />
                            </Box>
                            <Typography variant="subtitle1" className="title-text">
                                Rating Distribution
                            </Typography>
                        </Box>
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
                    <Box className="distribution-content">
                        <Box className="chart-container" ref={chartRef}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart
                                    onClick={() => {
                                        setSelectedIndex(null);
                                        setTooltipPos(null);
                                    }}
                                >
                                    {(() => {
                                        let cumulativeAngle = 0;
                                        return dataWithRadius.map((entry, index) => {
                                            const angle = (entry.value / totalValue) * 360;
                                            const startAngle = cumulativeAngle;
                                            const endAngle = cumulativeAngle + angle;
                                            cumulativeAngle = endAngle;

                                            return (
                                                <Pie
                                                    key={`pie-${index}`}
                                                    data={[{ value: entry.value }]}
                                                    dataKey="value"
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={50}
                                                    outerRadius={entry.outerRadius}
                                                    startAngle={startAngle}
                                                    endAngle={endAngle}
                                                    stroke="#fff"
                                                    strokeWidth={2}
                                                    fill={
                                                        selectedIndex === null
                                                            ? entry.color
                                                            : selectedIndex === index
                                                                ? entry.color
                                                                : lightenColor(entry.color, 40)
                                                    }
                                                    isAnimationActive={false}
                                                    onClick={(_, __, e: any) => {
                                                        e.stopPropagation();
                                                        if (selectedIndex === index) {
                                                            setSelectedIndex(null);
                                                            setTooltipPos(null);
                                                        } else {
                                                            const chartBox = chartRef.current?.getBoundingClientRect();
                                                            setSelectedIndex(index);
                                                            setTooltipPos(
                                                                chartBox
                                                                    ? {
                                                                        x: e.pageX - chartBox.left,
                                                                        y: e.pageY - chartBox.top,
                                                                    }
                                                                    : { x: 120, y: 120 }
                                                            );
                                                        }
                                                    }}
                                                    cursor="pointer"
                                                />
                                            );
                                        });
                                    })()}
                                </PieChart>
                            </ResponsiveContainer>
                            <Box className="chart-center-text">
                                <Typography variant="subtitle2">Service</Typography>
                                <Typography variant="subtitle2">Type</Typography>
                            </Box>
                            {selectedIndex !== null && tooltipPos && (
                                <Box
                                    className="custom-tooltip"
                                    sx={{
                                        position: "absolute",
                                        left: tooltipPos.x,
                                        top: tooltipPos.y,
                                        borderRadius: "12px",
                                        padding: "12px 16px",
                                        zIndex: 10,
                                        minWidth: 110,
                                        transform: "translate(-50%, 10px)",
                                    }}
                                >
                                    <Typography fontWeight={600} fontSize={15}>
                                        Rating :{" "}
                                        <span style={{ color: "#111" }}>
                                            {ratingDistributionData[selectedIndex]?.value || 0}
                                        </span>
                                    </Typography>
                                    <Typography fontWeight={500} fontSize={15}>
                                        Average :{" "}
                                        <span style={{ color: "#111" }}>
                                            {getAverage(ratingDistributionData[selectedIndex]?.value || 0)}{" "}
                                            <StarIcon sx={{ fontSize: 16, color: "#FFAE4C", mb: "-2px" }} />
                                        </span>
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                        <Box className="distribution-legend">
                            {ratingDistributionData.map(item => (
                                <Box key={item.name} className="legend-item">
                                    <Box className="legend-dot" style={{ backgroundColor: item.color }} />
                                    <Typography variant="caption">{item.name}</Typography>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default RatingDistributionCard;
