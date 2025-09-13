import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  IconButton,
} from "@mui/material";
//import MoreVertIcon from "@mui/icons-material/MoreVert";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./PreSaleOffersCard.scss";
import presale from "../../../../../../../src/assets/media/gif/presales.gif";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface PreSaleOffersCardProps {
  branchId: number;
  serviceId: number;
  month: number;
}

interface OfferBreakdownItem {
  label: string;
  with_offer: number;
  without_offer: number;
}

const PreSaleOffersCard: React.FC<PreSaleOffersCardProps> = ({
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
  const [chartData, setChartData] = useState<OfferBreakdownItem[]>([]);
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

  const Y_AXIS_VALUES = [0,50,100,150];

  const [xAxisLabels, setXAxisLabels] = useState<string[]>([]);

  useEffect(() => {
    if (!branchId || !serviceId || !month) return;

    const queryParams = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
    });

    apiGet(`${API.GET_OFFERS_METRICS_BASE_API}?${queryParams.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && res.data) {
          const data = res.data;
          setTotalOffersCreated(data.total_created ?? 0);
          setActiveOffers(data.active ?? 0);
          setExpiredOffers(data.expired ?? 0);
          setOffersApproved(data.approved ?? 0);
          setOffersRejected(data.rejected ?? 0);
          setConversionRate(Math.round(data.conversion_rate ?? 0));
        } else {
          showAlert("Failed to load pre-sale offer metrics.", "error");
        }
      })
      .catch(() => {
        showAlert("An error occurred while fetching pre-sale data.", "error");
      });
  }, [branchId, serviceId, month]);

  useEffect(() => {
    if (!branchId || !serviceId || !month) return;

    const queryParams = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
    });

    apiGet(`${API.GET_OFFERS_METRICS_PRE_SALES}?${queryParams.toString()}`)
      .then((res) => {
        if (res?.status?.code === 1000 && res.data?.plan_wise_stats) {
          const stats = res.data.plan_wise_stats;

          const transformed: OfferBreakdownItem[] = stats.map((item: any) => ({
            label: item.plan_name,
            with_offer: item.with_offer,
            without_offer: item.without_offer,
          }));

          setChartData(transformed);

          setXAxisLabels(stats.map((item: any) => item.plan_name));
        } else {
          setChartData([]);
          setXAxisLabels([]);
          showAlert("Error fetching pre-sale offer data.", "error");
        }
      })
      .catch(() => {
        setChartData([]);
        setXAxisLabels([]);
        showAlert("Error fetching pre-sale offer data.", "error");
      });
  }, [branchId, serviceId, month]);

  useEffect(() => {
    let current = 0;
    const duration = 600;
    const stepTime = 10;
    const increment = conversionRate / (duration / stepTime);

    const timer = setInterval(() => {
      current += increment;
      if (current >= conversionRate) {
        current = conversionRate;
        clearInterval(timer);
      }
      setAnimatedValue(Math.round(current));
    }, stepTime);

    return () => clearInterval(timer);
  }, [conversionRate]);

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  const SCALE = 1.5;

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Card elevation={3} className="pre-sale-card">
        <Box className="card-header">
          <Box className="icon-container">
            <img src={presale} alt="Pre-Sale Icon" className="presale-icon" />
          </Box>
          <Typography className="card-title">Pre-Sale Based Offers</Typography>
           {/* <IconButton className="more-options-button" size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>              may be used in the future */}   
        </Box>

        <Box className="card-body">
          <Box className="left-section">
            <Box className="metric-card full-width">
              <Typography className="metric-label">
                Total Offers Created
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
                <svg className="progress-circle-svg" viewBox="0 0 40 40">
                  <circle
                    className="progress-circle-bg"
                    cx="20"
                    cy="20"
                    r={radius}
                    strokeWidth={strokeWidth}
                  />
                  <circle
                    className="progress-circle-fg"
                    cx="20"
                    cy="20"
                    r={radius}
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <Box className="progress-text-container">
                  <Typography className="progress-percentage">
                    {animatedValue}%
                  </Typography>
                </Box>
              </Box>
              <Typography className="progress-label">
                Offer Conversion Rate
              </Typography>
            </Box>
          </Box>

          <Box className="right-section">
            <Box className="bar-chart-scroll">
              <Box className="bar-chart-container">
                <Box className="y-axis-labels">
                  {Y_AXIS_VALUES.map((val) => (
                    <Typography key={val} className="y-axis-label">
                      {val}
                    </Typography>
                  ))}
                </Box>

                <Box className="grid-lines">
                  {Y_AXIS_VALUES.map((val, idx) => (
                    <Box key={`grid-${val}-${idx}`} className="grid-line"></Box>
                  ))}
                </Box>

                <Box className="bar-chart">
                  {xAxisLabels.map((label, idx) => {
                    const data = chartData.find((item) =>
                      item.label.toLowerCase().includes(label.toLowerCase())
                    );
                    const withOffer = data?.with_offer ?? 0;
                    const withoutOffer = data?.without_offer ?? 0;

                    return (
                      <Box key={idx} className="bar-group">
                        <Box
                          className="bar without-offers"
                          style={{ height: `${withoutOffer * SCALE}px` }}
                        />
                        <Box
                          className="bar with-offers"
                          style={{ height: `${withOffer * SCALE}px` }}
                        />
                      </Box>
                    );
                  })}
                </Box>

                <Box className="x-axis-labels">
                  {xAxisLabels.map((label, idx) => (
                    <Typography key={idx} className="x-axis-label">
                      {label}
                    </Typography>
                  ))}
                </Box>
              </Box>
            </Box>

            <Box className="chart-legend">
              <Box className="legend-item">
                <Box className="legend-color with-offers" />
                <Typography>With Offers</Typography>
              </Box>
              <Box className="legend-item">
                <Box className="legend-color without-offers" />
                <Typography>Without Offers</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Card>
    </>
  );
};

export default PreSaleOffersCard;
