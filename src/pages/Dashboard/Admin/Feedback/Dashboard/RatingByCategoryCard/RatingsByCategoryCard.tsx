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

// Updated data and colors to match the design
const ratingsByCategoryData = [
    { name: 'PT Session', Service: 4.8, Employee: 3.8, Sentiment: 3.5 },
    { name: 'Classes', Service: 2.5, Employee: 4.2, Sentiment: 2.8 },
    { name: 'Competition', Service: 3.2, Employee: 3.5, Sentiment: 3.4 },
    { name: 'Events', Service: 2.8, Employee: 4.9, Sentiment: 3.7 },
];

const categoryColors = {
    Service: '#7086FD',
    Employee: '#6FD195',
    Sentiment: '#FFAE4C'
};

const CustomXAxisTick = (props: any) => {
    const { x, y } = props;
    return (
        <g transform={`translate(${x},${y})`}>
            <foreignObject x={-10} y={5} width={20} height={20}>
                <StarIcon style={{ color: '#FFD700', fontSize: '1rem' }} />
            </foreignObject>
        </g>
    );
};

const RatingsByCategoryCard = () => {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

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
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={ratingsByCategoryData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 40 }} barGap={3} barCategoryGap={"70%"}>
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