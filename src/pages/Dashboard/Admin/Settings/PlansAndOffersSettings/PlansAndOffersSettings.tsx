import React, { useState, useEffect, useRef } from "react";
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Menu,
    MenuItem,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CloseIcon from "@mui/icons-material/Close";
import "./PlansAndOffersSettings.scss"; // We'll create this SCSS file next
import AddNewPlan from "../../AddNewPlan/AddNewPlan";
import { apiGet, apiDelete } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import CustomAlert from "../../../../../components/Alert/CustomAlert";

type PlansAndOffersSettingsProps = {
    branchId: number | null;
};

interface PlanDetails {
    id: number;
    planName: string;
    planDuration: number;
    actualAmount: number;
    standardDiscountPercentage: number;
    standardAmount: number;
    minDiscountPercentage: number;
    maxDiscountPercentage: number;
    lostLeadsSpecialDiscount: number;
    branchId: number;
    createdBy: number;
}

const PlansAndOffersSettings: React.FC<PlansAndOffersSettingsProps> = ({
    branchId,
}) => {
    const [isAddingNewPlan, setIsAddingNewPlan] = useState(false);
    const [plans, setPlans] = useState<PlanDetails[]>([]);
    const [selectedPlanId, setSelectedPlanId] = useState<number | undefined>(
        undefined
    );
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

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

    const scrollRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: "left" | "right") => {
        if (scrollRef.current) {
            const scrollAmount = direction === "left" ? -600 : 600;
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
    };

    useEffect(() => {
        if (branchId !== null) {
            fetchPlans();
        }
    }, [branchId]);

    const fetchPlans = () => {
        if (branchId === null) return;
        apiGet(`${API.GET_PRICING_PLANS}?branchId=${Number(branchId)}`)
            .then((data) => {
                if (data.status.code === 1000) {
                    setPlans(data.data.offerPlans || []);
                } else {
                    setPlans([]);
                    showAlert(
                        data.status.message || "Failed to fetch plans. Please try again.",
                        "error"
                    );
                }
            })
            .catch(() => {
                setPlans([]);
                showAlert("Something went wrong while fetching plans.", "error");
            });
    };

    const handleDeletePlan = (planId: number) => {
        const url = `${API.DELETE_PRICING_PLAN}/${planId}`;
        apiDelete(url)
            .then((response) => {
                const statusCode: number = response?.status?.code;
                const message: string = response?.status?.message;

                if (statusCode === 1000) {
                    fetchPlans();
                    showAlert("Plan deleted successfully", "success");
                } else {
                    showAlert(message, "error");
                }
            })
            .catch(() => {
                showAlert("Failed to delete plan. Please try again.", "error");
            });
    };

    const getColorTheme = (index: number): string => {
        const colorThemes = [
            "color-theme-1",
            "color-theme-2",
            "color-theme-3",
            "color-theme-4",
        ];
        return colorThemes[index % 4];
    };

    return (
        <Box className="plans-offers-settings-container">
            <CustomAlert
                message={alertMessage}
                severity={alertSeverity}
                isVisible={isAlertVisible}
                onClose={() => setIsAlertVisible(false)}
            />
            <Box className="plans-and-offer-header">
                <Typography className="plans-title">Plans & Offers</Typography>
                <Typography
                    className="add-plan-button"
                    onClick={() => {
                        setSelectedPlanId(undefined); // Ensure no plan is selected for adding new
                        setIsAddingNewPlan(true);
                    }}
                >
                    Add plan +
                </Typography>
            </Box>

            <Box className="plans-wrapper">
                <Box className="plans-container" ref={scrollRef}>
                    {plans.map((plan, index) => (
                        <Card key={plan.id} className={`plan-card ${getColorTheme(index)}`}>
                            <CardContent>
                                <Box className="plan-header">
                                    <Typography className="plan-title">
                                        {plan.planName}
                                    </Typography>
                                    <Box className="plan-duration-box">
                                        <Box className="duration-pill">
                                            {plan.planDuration} Months
                                        </Box>
                                        <IconButton
                                            onClick={(e) => {
                                                setAnchorEl(e.currentTarget);
                                                setSelectedPlanId(plan.id);
                                            }}
                                            sx={{ padding: 0 }}
                                        >
                                            <MoreVertIcon sx={{ alignSelf: "flex-end" }} />
                                        </IconButton>
                                        <Menu
                                            anchorEl={anchorEl}
                                            open={Boolean(anchorEl) && selectedPlanId === plan.id}
                                            onClose={() => setAnchorEl(null)}
                                        >
                                            <MenuItem
                                                onClick={() => {
                                                    // setSelectedPlanId is already set
                                                    setIsAddingNewPlan(true);
                                                    setAnchorEl(null);
                                                }}
                                            >
                                                Edit
                                            </MenuItem>
                                            <MenuItem
                                                onClick={() => {
                                                    // setSelectedPlanId is already set
                                                    setOpenDeleteDialog(true);
                                                    setAnchorEl(null);
                                                }}
                                            >
                                                Delete
                                            </MenuItem>
                                        </Menu>
                                    </Box>
                                </Box>
                                <Box className="plan-details-grid">
                                    <Box className="detail-row">
                                        <Typography className="label">Actual Amount</Typography>
                                        <Typography className="colon">:</Typography>
                                        <Typography className="value actual-amount">
                                            ₹{plan.actualAmount}
                                        </Typography>
                                    </Box>
                                    <Box className="detail-row">
                                        <Typography className="std-amt-label">
                                            Standard Amount
                                        </Typography>
                                        <Typography className="colon">:</Typography>
                                        <Typography className="value standard-amount">
                                            ₹{plan.standardAmount}
                                        </Typography>
                                    </Box>
                                    <Box className="detail-row">
                                        <Typography className="label">Standard Discount</Typography>
                                        <Typography className="colon">:</Typography>
                                        <Box className="value">
                                            <Box className="discount-badge">
                                                {plan.standardDiscountPercentage}%
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box className="detail-row">
                                        <Typography className="label">AI Discount Range</Typography>
                                        <Typography className="colon">:</Typography>
                                        <Typography className="value">
                                            {plan.minDiscountPercentage}% - {plan.maxDiscountPercentage}%
                                        </Typography>
                                    </Box>
                                    <Box className="detail-row">
                                        <Typography className="label">Win-Back Special Discount</Typography>
                                        <Typography className="colon">:</Typography>
                                        <Box className="value">
                                            <Box className="discount-badge">
                                                {(plan.lostLeadsSpecialDiscount !== null && plan.lostLeadsSpecialDiscount !== undefined)
                                                    ? `${plan.lostLeadsSpecialDiscount}%`
                                                    : 'NIL'}
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    ))}
                </Box>
                <Box className="scroll-arrow left" onClick={() => scroll("left")}>
                    {"<"}
                </Box>
                <Box className="scroll-arrow right" onClick={() => scroll("right")}>
                    {">"}
                </Box>
            </Box>

            <Box className="integrated-plans-header">
                <Typography className="integrated-plans-title">Integrated Plans</Typography>
                <Typography
                    className="integrated-add-plan-button"
                    onClick={() => {
                        setSelectedPlanId(undefined);
                        setIsAddingNewPlan(true);
                    }}
                >
                    Add plan +
                </Typography>
            </Box>
            <Box className="integrated-plans-container">
                <Typography className="no-integrated-plans-text">
                    No integrated plans available.
                </Typography>
            </Box>
            <Dialog
                open={openDeleteDialog}
                onClose={() => setOpenDeleteDialog(false)}
                maxWidth="md" // Changed from "sm" to "md" to match original
                className="delete-dialog" // Ensure this class is defined in PlansAndOffersSettings.scss
            >
                <DialogTitle>
                    {plans.find((plan) => plan.id === selectedPlanId)?.planName} Plan
                    <IconButton onClick={() => setOpenDeleteDialog(false)} sx={{ position: 'absolute', right: 8, top: 8 }}>
                        <CloseIcon className="close-icon" />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        Do you really want to delete{" "}
                        {plans.find((plan) => plan.id === selectedPlanId)?.planName} plan?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setOpenDeleteDialog(false)}
                        variant="outlined"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            if (selectedPlanId) {
                                handleDeletePlan(selectedPlanId);
                            }
                            setOpenDeleteDialog(false);
                        }}
                        color="error"
                        variant="contained"
                        className="delete-button" // Ensure this class is defined
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>

            {isAddingNewPlan && (
                <AddNewPlan
                    open={isAddingNewPlan}
                    onClose={() => {
                        setIsAddingNewPlan(false);
                        setSelectedPlanId(undefined);
                    }}
                    planId={selectedPlanId}
                    branchId={branchId}
                    onCreate={fetchPlans}
                />
            )}
        </Box>
    );
};

export default PlansAndOffersSettings;