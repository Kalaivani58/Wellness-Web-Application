import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./MembershipRenewalCard.scss";
import membership from "../../../../../../../src/assets/media/gif/membership.gif";
import { apiGet } from "../../../../../../services/ApiServices";
import * as API from "../../../../../../constants/api";

interface MembershipRenewalCardProps {
  branchId: number;
  serviceId: number;
  month: number;
}

const MembershipRenewalCard: React.FC<MembershipRenewalCardProps> = ({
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
  const [membershipChartData, setMembershipChartData] = useState<
    { label: string; withOffer: number; withoutOffer: number }[]
  >([]);
  const [membershipPlans, setMembershipPlans] = useState<string[]>([]);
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
          showAlert("No data found for Membership Renewals.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to fetch Membership Renewal data.", "error");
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

  useEffect(() => {
    if (!branchId || !serviceId || !month) return;

    const queryParams = new URLSearchParams({
      branchId: branchId.toString(),
      serviceId: serviceId.toString(),
      month: month.toString(),
    });

    apiGet(
      `${API.GET_OFFERS_METRICS_MEMBERSHIP_RENEWAL}?${queryParams.toString()}`
    )
      .then((res) => {
        if (
          res?.status?.code === 1000 &&
          Array.isArray(res?.data?.plan_wise_stats)
        ) {
          const stats = res.data.plan_wise_stats;

          // ✅ Transform API data
          const formatted = stats.map((item: any) => ({
            label: item.plan_name ?? "N/A",
            withOffer: item.with_offer ?? 0,
            withoutOffer: item.without_offer ?? 0,
          }));

          // ✅ Extract X-axis labels dynamically
          const planLabels = stats.map((item: any) => item.plan_name ?? "N/A");

          setMembershipChartData(formatted);
          setMembershipPlans(planLabels);
        } else {
          setMembershipChartData([]);
          setMembershipPlans([]);
        }
      })
      .catch(() => {
        setMembershipChartData([]);
        setMembershipPlans([]);
      });
  }, [branchId, serviceId, month]);

  const radius = 18;
  const strokeWidth = 4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (conversionRate / 100) * circumference;

  const SCALE = 200 / 500;

  return (
    <>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Paper elevation={2} className="membership-renewal-card">
        <Box className="card-header">
          <Box className="icon-container">
            <img
              src={membership}
              alt="Membership Icon"
              className="membership-icon"
            />
          </Box>
          <Typography className="card-title">
            Membership Renewal Offers
          </Typography>
          <IconButton className="more-options-button" size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>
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
            <Box className="scroll-wrapper">
              <Box className="bar-chart-container">
                <Box className="y-axis-labels">
                  {[0, 100, 200, 300, 400, 500].map((val) => (
                    <Typography key={val} className="y-axis-label">
                      {val}
                    </Typography>
                  ))}
                </Box>

                <Box className="bar-chart">
                  {membershipPlans.map((plan, idx) => {

                    const match = membershipChartData.find((item) =>
                      item.label.toLowerCase().includes(plan.toLowerCase())
                    );
                    const withOffer = match?.withOffer ?? 0;
                    const withoutOffer = match?.withoutOffer ?? 0;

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
                  {membershipPlans.map((label, idx) => (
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
      </Paper>
    </>
  );
};

export default MembershipRenewalCard;
