import React, { useState, useEffect } from "react";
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
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import StarIcon from '@mui/icons-material/Star';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./RatingsByCategoryCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface RatingCategoryData {
    name: string;
    Service: number;
    Employee: number;
    Sentiment: number;
}

const categoryColors = {
    Service: '#7086FD',
    Employee: '#6FD195',
    Sentiment: '#FFAE4C'
};

const CustomXAxisTick = (props: any) => {
    const { x, y } = props;
    return (
        <g transform={`translate(${x},${y})`}>
            <foreignObject x={-7} y={-5} width={20} height={20}>
                <StarIcon style={{ color: '#FFD700', fontSize: '1rem' }} />
            </foreignObject>
        </g>
    );
};

const RatingsByCategoryCard = () => {
    const [ratingsByCategoryData, setRatingsByCategoryData] = useState<RatingCategoryData[]>([
        { name: 'PT Session', Service: 0, Employee: 0, Sentiment: 0 },
        { name: 'Classes', Service: 0, Employee: 0, Sentiment: 0 },
        { name: 'Competition', Service: 0, Employee: 0, Sentiment: 0 },
        { name: 'Events', Service: 0, Employee: 0, Sentiment: 0 },
    ]);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

    useEffect(() => {
        const fetchRatingsByCategory = async () => {
            try {
                setLoading(true);
           const response = await apiGet(API.GET_CATEGORY_WISE_API, { params: { month, year } });


                console.log("Category-wise Ratings API Response:", response);

                if (Array.isArray(response?.data)) {
                    setRatingsByCategoryData(response.data);
                } else {
                    showAlert("Invalid response format from API", "error");
                    setRatingsByCategoryData([
                        { name: 'PT Session', Service: 0, Employee: 0, Sentiment: 0 },
                        { name: 'Classes', Service: 0, Employee: 0, Sentiment: 0 },
                        { name: 'Competition', Service: 0, Employee: 0, Sentiment: 0 },
                        { name: 'Events', Service: 0, Employee: 0, Sentiment: 0 },
                    ]);
                }
            } catch (error) {
                console.error("Error fetching category-wise ratings:", error);
                showAlert("Failed to fetch ratings by category", "error");
            } finally {
                setLoading(false);
            }
        };

        fetchRatingsByCategory();
    }, []);

    const showAlert = (
        message: string,
        severity: "error" | "warning" | "info" | "success"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    };

    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    if (loading) {
        return (
            <Card className="ratings-by-category-card loading">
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
            <Card className="ratings-by-category-card">
                <CardContent className="card-content">
                    <Box className="card-header">
                        <Box className="card-title">
                            <Box className="icon-container">
                                <FormatListBulletedIcon className="title-icon" />
                            </Box>
                            <Typography variant="subtitle1" className="title-text">
                                Ratings by Category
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
                    <Box className="category-ratings-chart">
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={ratingsByCategoryData} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 40 }} barGap={3} barCategoryGap={"70%"}>
                                <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={false} />
                                <XAxis
                                    type="number"
                                    domain={[0, 5]}
                                    ticks={[1, 2, 3, 4, 5]}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={<CustomXAxisTick />}
                                />
                                <YAxis type="category" dataKey="name" axisLine={true} tickLine={false} width={80} />
                                <Tooltip cursor={{ fill: 'rgba(238, 240, 242, 0.5)' }} />
                                <Bar dataKey="Service" fill={categoryColors.Service} barSize={8} radius={[0, 5, 5, 0]} />
                                <Bar dataKey="Employee" fill={categoryColors.Employee} barSize={8} radius={[0, 5, 5, 0]} />
                                <Bar dataKey="Sentiment" fill={categoryColors.Sentiment} barSize={8} radius={[0, 5, 5, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                        <Box className="category-legend">
                            {Object.entries(categoryColors).map(([name, color]) => (
                                <Box key={name} className="legend-item">
                                    <Box className="legend-dot" style={{ backgroundColor: color }} /> {name}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

export default RatingsByCategoryCard;
