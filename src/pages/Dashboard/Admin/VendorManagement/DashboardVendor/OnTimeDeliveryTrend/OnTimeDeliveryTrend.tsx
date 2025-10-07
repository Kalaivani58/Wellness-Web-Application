import React, { useState } from 'react';
import {
    Card,
    CardContent,
    Typography,
    Box,
} from '@mui/material';
import time from '../../../../../../assets/media/gif/time.gif';
import './OnTimeDeliveryTrend.scss';

const chartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8', 'Week 9','Week 10', 'Week 11', 'Week 12'],
    datasets: [
        {
            borderColor: '#03a9f4',
            data: [10, 25, 33, 38, 30, 25, 50, 35, 49, 55, 60, 58], 
        },
        {
            borderColor: '#ffeb3b',
            data: [24, 18, 19, 15, 12, 8, 2, 8, 5, 3, 6, 4], 
        },
        {
            borderColor: '#4caf50',
            data: [0, 9, 15, 19, 28, 32, 31, 40, 44, 51, 55, 59], 
        }
    ]
};

const yAxisLabels = [60, 50, 40, 30, 20, 10, 0];


const createSvgPath = (points: (number | null | undefined)[], width: number, height: number, maxVal: number, padding: { left: number; right: number }) => {
    const validPoints = points.map((p, i) => (p != null ? { x: i, y: p } : null)).filter(p => p !== null) as { x: number; y: number }[];
    if (validPoints.length === 0) return '';

    const effectiveWidth = width - padding.left - padding.right;
    const stepX = effectiveWidth / (points.length - 1);
    
    let path = `M ${padding.left + validPoints[0].x * stepX} ${height - (validPoints[0].y / maxVal) * height}`;

    for (let i = 0; i < validPoints.length - 1; i++) {
        const p1 = validPoints[i];
        const p2 = validPoints[i + 1];

        const x1 = padding.left + p1.x * stepX;
        const y1 = height - (p1.y / maxVal) * height;
        const x2 = padding.left + p2.x * stepX;
        const y2 = height - (p2.y / maxVal) * height;

        const cx1 = x1 + (x2 - x1) / 2;
        const cy1 = y1;
        const cx2 = cx1;
        const cy2 = y2;

        path += ` C ${cx1},${cy1} ${cx2},${cy2} ${x2},${y2}`;
    }
    return path;
};


const OnTimeDeliveryTrend: React.FC = () => {
    const chartWidth = 800;
    const chartHeight = 240;
    const yAxisMax = 70;


    const padding = { left: 20, right: 0 };
    const effectiveWidth = chartWidth - padding.left - padding.right;

    const [tooltip, setTooltip] = useState<{
        visible: boolean;
        x: number;
        index: number;
        label: string;
        points: { color: string; value: number | null | undefined }[];
    } | null>(null);

  
    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left - padding.left;
        const totalPoints = chartData.labels.length;
        const pointIndex = Math.round(x / (effectiveWidth / (totalPoints - 1)));
        const clampedIndex = Math.max(0, Math.min(pointIndex, totalPoints - 1));

        if (tooltip?.index !== clampedIndex) {
            setTooltip({
                visible: true,
                x: padding.left + (clampedIndex / (totalPoints - 1)) * effectiveWidth,
                index: clampedIndex,
                label: chartData.labels[clampedIndex],
                points: chartData.datasets.map(dataset => ({
                    color: dataset.borderColor,
                    value: dataset.data[clampedIndex],
                }))
            });
        }
    };

    const handleMouseLeave = () => {
        setTooltip(null);
    };

    return (
        <Box className="otd-container">
            <Card className="otd-card">
                <CardContent className="otd-card__content">
                    <Box className="otd-header">
                        <Box className="otd-header__title-group">
                            <Box className="title-gif-wrapper">
                                <img src={time} alt="On Time Delivery Trend" className="title-gif" />
                            </Box>
                            <Typography variant="h6" component="div" className="otd-header__title">
                                On Time Delivery Trend
                            </Typography>
                        </Box>
                    </Box>

                    <Box className="otd-chart-area">
                        <Box className="otd-chart__y-axis-title">
                            <Typography variant="caption">
                                On Time Delivery Rate
                            </Typography>
                        </Box>

                        <Box className="otd-chart__y-axis" style={{ height: chartHeight }}>
                            {yAxisLabels.map((label) => (
                                <Typography
                                    key={label}
                                    variant="caption"
                                    className="otd-chart__y-axis-label"
                                    style={{ bottom: `${(label / yAxisMax) * 100}%` }}
                                >
                                    {label}
                                </Typography>
                            ))}
                        </Box>

                        <Box className="otd-chart__scroll-container">
                            <Box
                                className="otd-chart__canvas"
                                style={{ width: chartWidth, height: chartHeight }}
                                onMouseMove={handleMouseMove}
                                onMouseLeave={handleMouseLeave}
                            >
                                {yAxisLabels.map((label) => (
                                    <Box
                                        key={`line-${label}`}
                                        className="otd-chart__grid-line"
                                        style={{ bottom: `${(label / yAxisMax) * 100}%` }}
                                    />
                                ))}
                     
                                {chartData.labels.map((_, index) => (
                                    <Box
                                        key={`vline-${index}`}
                                        className="otd-chart__grid-line--vertical"
                                        style={{
                                            left: `${padding.left + (index / (chartData.labels.length - 1)) * effectiveWidth}px`,
                                            top: `${((yAxisMax - yAxisLabels[0]) / yAxisMax) * 100}%`
                                        }}
                                    />
                                ))}

                                {chartData.datasets.map((dataset, index) => (
                                    <svg key={index} className="otd-chart__svg-line">
                                        <path
                                            d={createSvgPath(dataset.data, chartWidth, chartHeight, yAxisMax, padding)}
                                            stroke={dataset.borderColor}
                                            fill="none"
                                            strokeWidth="2"
                                        />
                                    </svg>
                                ))}

                                {tooltip && tooltip.visible && (
                                    <>
                                        <Box className="otd-chart__hover-line" style={{ left: `${tooltip.x}px` }} />

                                        {tooltip.points.map((point, i) => (
                                            point.value !== undefined && point.value !== null && <Box
                                                key={i}
                                                className="otd-chart__hover-point"
                                                style={{
                                                    left: `${tooltip.x}px`,
                                                    bottom: `${(point.value / yAxisMax) * 100}%`,
                                                    backgroundColor: point.color,
                                                    borderColor: point.color,
                                                }}
                                            />
                                        ))}

                                        <Box
                                            className="otd-tooltip"
                                            style={{
                                                left: `${tooltip.x}px`,
                                                transform: tooltip.x > chartWidth / 2 ? 'translateX(-100%) translateX(-10px)' : 'translateX(10px)',
                                            }}
                                        >
                                            <Typography variant="body2" className="otd-tooltip__title">
                                                {tooltip.label}
                                            </Typography>
                                            {tooltip.points.map((point, i) => (
                                                point.value !== undefined && point.value !== null && <Box key={i} className="otd-tooltip__item">
                                                    <Box
                                                        className="otd-tooltip__color-swatch"
                                                        style={{ backgroundColor: point.color }}
                                                    />
                                                    <Typography variant="caption">
                                                        Value: {point.value}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    </>
                                )}
                            </Box>
                            <Box className="otd-chart__x-axis" style={{ width: chartWidth, height: '1.5rem' }}>
                  
                                {chartData.labels.map((label, index) => (
                                    <Typography
                                        key={label}
                                        variant="caption"
                                        className="otd-chart__x-axis-label"
                                        style={{
                                            left: `${padding.left + (index / (chartData.labels.length - 1)) * effectiveWidth}px`
                                        }}
                                    >
                                        {label}
                                    </Typography>
                                ))}
                            </Box>
                        </Box>
                    </Box>
                    <Box className="otd-chart__x-axis-title">
                        <Typography variant="caption">
                            Time (week)
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default OnTimeDeliveryTrend;