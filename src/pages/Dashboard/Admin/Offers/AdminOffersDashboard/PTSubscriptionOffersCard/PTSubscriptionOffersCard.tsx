import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
} from "@mui/material";
//import MoreVertIcon from "@mui/icons-material/MoreVert";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import subcription from "../../../../../../../src/assets/media/gif/subcription.gif";
import "./PTSubscriptionOffersCard.scss";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface PTSubscriptionOffersCardProps {
  branchId: number;
  serviceId?: number;
  month: number;
}

const PTSubscriptionOffersCard: React.FC<PTSubscriptionOffersCardProps> = ({
  branchId,
  serviceId,
  month,
}) => {
  const [totalOffersCreated, setTotalOffersCreated] = useState(0);
  const [activeOffers, setActiveOffers] = useState(0);
  const [expiredOffers, setExpiredOffers] = useState(0);
  const [offersApproved, setOffersApproved] = useState(0);
  const [offersRejected, setOffersRejected] = useState(0);
  const [conversionRate, setConversionRate] = useState(0);
  const [animatedValue, setAnimatedValue] = useState(0);
  const [activeFilter, setActiveFilter] = useState<"D" | "W" | "M">("M");

  const [offerDrivenData, setOfferDrivenData] = useState<number[]>([]);
  const [nonOfferData, setNonOfferData] = useState<number[]>([]);
  const [xAxisLabels, setXAxisLabels] = useState<string[]>([]);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<
    "error" | "warning" | "info" | "success"
  >("error");

  const showAlert = (
    message: string,
    severity: "error" | "warning" | "info" | "success"
  ) => {
    setIsAlertVisible(true);
    setAlertMessage(message);
    setAlertSeverity(severity);
  };

  const CHART_HEIGHT_PX = 210;
  const MAX_Y_AXIS_VALUE = 600;
  const Y_AXIS_VALUES = [0, 100, 200, 300, 400];

  useEffect(() => {
    if (!branchId || serviceId === undefined || !month) return;

    const query = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
    });

    apiGet(`${API.GET_OFFERS_METRICS_BASE_API}?${query.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && res.data) {
          const d = res.data;
          setTotalOffersCreated(d.total_created ?? 0);
          setActiveOffers(d.active ?? 0);
          setExpiredOffers(d.expired ?? 0);
          setOffersApproved(d.approved ?? 0);
          setOffersRejected(d.rejected ?? 0);
          setConversionRate(Math.round(d.conversion_rate ?? 0));
        } else {
          showAlert("No PT subscription data found.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to fetch PT subscription metrics.", "error");
      });
  }, [branchId, serviceId, month]);

  useEffect(() => {
    let current = 0;
    const end = conversionRate;
    const duration = 600;
    const stepMs = 10;
    const inc = end / (duration / stepMs);

    const tm = setInterval(() => {
      current += inc;
      if (current >= end) {
        current = end;
        clearInterval(tm);
      }
      setAnimatedValue(Math.round(current));
    }, stepMs);

    return () => clearInterval(tm);
  }, [conversionRate]);

  useEffect(() => {
    if (!branchId || serviceId === undefined || !month) return;
    const filterMap: Record<string, string> = {
      D: "day",
      W: "week",
      M: "month",
    };
    const filterValue = filterMap[activeFilter] || "month";

    const queryParams = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
      filterType: filterValue,
    });

    apiGet(
      `${API.GET_OFFERS_METRICS_PT_SUBSCRIPTION}?${queryParams.toString()}`
    )
      .then((res) => {
        const stats = res?.data?.service_redemption_stats;
        if (res?.status?.code === 1000 && Array.isArray(stats)) {
          const offer = stats.map((item: any) => item.with_offer ?? 0);
          const nonOffer = stats.map((item: any) => item.without_offer ?? 0);

          const labels = stats.map((item: any) => item.period ?? "N/A");

          setOfferDrivenData(offer);
          setNonOfferData(nonOffer);
          setXAxisLabels(labels);
        } else {
          setOfferDrivenData([]);
          setNonOfferData([]);
          setXAxisLabels([]);
        }
      })
      .catch(() => {
        setOfferDrivenData([]);
        setNonOfferData([]);
        setXAxisLabels([]);
      });
  }, [branchId, serviceId, month, activeFilter]);

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  const generatePolylinePoints = (data: number[]) => {
    if (data.length === 0) return "";
    const width = data.length * 56;
    return data
      .map((v, i) => {
        const x = ((i + 0.5) / data.length) * width;
        const y = CHART_HEIGHT_PX - (v / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX;

        return `${x},${y}`;
      })
      .join(" ");
  };

  const generateShadedAreaPath = () => {
    if (offerDrivenData.length === 0 || nonOfferData.length === 0)
      return "M 0 0 Z";
    const width = offerDrivenData.length * 56;
    let path = `M ${(0.5 / offerDrivenData.length) * width},${
      CHART_HEIGHT_PX -
      (offerDrivenData[0] / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX
    }`;

    offerDrivenData.forEach((v, i) => {
      const x = ((i + 0.5) / offerDrivenData.length) * width;
      const y = CHART_HEIGHT_PX - (v / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX;
      path += ` L ${x},${y}`;
    });

    for (let i = nonOfferData.length - 1; i >= 0; i--) {
      const x = ((i + 0.5) / nonOfferData.length) * width;
      const y =
        CHART_HEIGHT_PX -
        (nonOfferData[i] / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX;
      path += ` L ${x},${y}`;
    }

    return `${path} Z`;
  };

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper elevation={2} className="pt-subscription-card">
        <Box className="card-header">
          <Box className="icon-container">
            <img
              src={subcription}
              alt="Subscription Icon"
              className="subcription-icon"
            />
          </Box>
          <Typography className="card-title">PT Subscription Offers</Typography>
          {/* <IconButton className="more-options-button" size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>              may be used in the future */}   
        </Box>

        <Box className="card-body">
          <Box className="left-section">
            <Box className="metric-card full-width">
              <Typography className="metric-label">
                Total Offer Created
              </Typography>
              <Typography className="metric-value">
                {totalOffersCreated}
              </Typography>
            </Box>

            <Box className="metrics-grid">
              <Box className="metric-card">
                <Typography className="metric-label">Active Offers</Typography>
                <Typography className="metric-value">{activeOffers}</Typography>
              </Box>
              <Box className="metric-card">
                <Typography className="metric-label">Expired Offers</Typography>
                <Typography className="metric-value">
                  {expiredOffers}
                </Typography>
              </Box>
              <Box className="metric-card">
                <Typography className="metric-label">
                  Offers Approved
                </Typography>
                <Typography className="metric-value">
                  {offersApproved}
                </Typography>
              </Box>
              <Box className="metric-card">
                <Typography className="metric-label">
                  Offers Rejected
                </Typography>
                <Typography className="metric-value">
                  {offersRejected}
                </Typography>
              </Box>
            </Box>

            <Box className="conversion-rate">
              <Box className="progress-circle-wrapper">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 40 40"
                  className="progress-circle-svg"
                >
                  <circle
                    cx="20"
                    cy="20"
                    r={radius}
                    strokeWidth={strokeWidth}
                    className="progress-circle-bg"
                  />
                  <circle
                    cx="20"
                    cy="20"
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="progress-circle-fg"
                  />
                </svg>
                <Box className="progress-text-container">
                  <Typography className="progress-percentage">
                    {animatedValue}%
                  </Typography>
                </Box>
              </Box>
              <Box className="progress-label">
                <Typography className="progress-text">
                  Offer Conversion Rate
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box className="right-section">
            <Box className="chart-header">
              <Box className="time-filters">
                {(["D", "W", "M"] as const).map((k) => (
                  <Button
                    key={k}
                    size="small"
                    className={`filter-button ${
                      activeFilter === k ? "active" : ""
                    }`}
                    onClick={() => setActiveFilter(k)}
                  >
                    {k}
                  </Button>
                ))}
              </Box>
            </Box>

            <Box className="scroll-wrapper">
              <Box
                className="line-chart-container"
                style={{
                  width: `${Math.max(xAxisLabels.length * 56, 280) + 40}px`,
                  paddingLeft: "2rem",
                }}
              >
                <Box className="y-axis-labels">
                  {Y_AXIS_VALUES.map((v) => (
                    <Typography key={v} className="y-axis-label">
                      {v}
                    </Typography>
                  ))}
                </Box>

                <Box className="chart-area">
                  <svg
                    width={`${Math.max(xAxisLabels.length * 56, 280)}px`}
                    height="200"
                    viewBox={`0 0 ${Math.max(
                      xAxisLabels.length * 56,
                      280
                    )} 200`}
                    preserveAspectRatio="none"
                  >
                    {Y_AXIS_VALUES.map((val) => {
                      const y =
                        CHART_HEIGHT_PX -
                        (val / MAX_Y_AXIS_VALUE) * CHART_HEIGHT_PX;
                      return (
                        <line
                          key={val}
                          x1="0"
                          y1={y}
                          x2={Math.max(xAxisLabels.length * 56, 280)}
                          y2={y}
                          className="grid-line-svg"
                          stroke="#d1d5db"
                          strokeWidth="1"
                          strokeDasharray="4 2"
                          opacity="0.8"
                        />
                      );
                    })}

                    {offerDrivenData.length > 0 && (
                      <>
                        <path
                          d={generateShadedAreaPath()}
                          className="shaded-area"
                        />
                        <polyline
                          points={generatePolylinePoints(offerDrivenData)}
                          className="line offer-driven-line"
                        />
                        <polyline
                          points={generatePolylinePoints(nonOfferData)}
                          className="line non-offer-line"
                        />
                      </>
                    )}
                  </svg>
                </Box>

                <Box
                  className="x-axis-labels"
                  style={{
                    width: `${Math.max(xAxisLabels.length * 56, 280)}px`,
                  }}
                >
                  {xAxisLabels.map((label, index) => (
                    <Typography key={index} className="x-axis-label">
                      {label}
                    </Typography>
                  ))}
                </Box>
              </Box>
            </Box>

            <Box className="chart-legend">
              <Box className="legend-item">
                <Box className="legend-color offer-driven-color" />
                <Typography>Offer-driven</Typography>
              </Box>
              <Box className="legend-item">
                <Box className="legend-color non-offer-color" />
                <Typography>Non-offer</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>
    </>
  );
};

export default PTSubscriptionOffersCard;
