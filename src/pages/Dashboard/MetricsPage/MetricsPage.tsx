import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
} from "@mui/material";
import Grid from "@mui/material/Unstable_Grid2"; 
import { Close } from "@mui/icons-material";
import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PersonIcon from "@mui/icons-material/Person";
import searchGif from "../../../assets/media/gif/search.gif";
import "./MetricsPage.scss";
import AddMetricPopup from "../AddMetric/AddMetric";
import CustomAlert from "../../../components/Alert/CustomAlert";
import { apiGet, apiDelete } from "../../../services/ApiServices";
import * as API from "../../../constants/api";
import { useMetricContext } from "../../../context/MetricContext";
import Loader from "../../../components/Loader/Loader";
import SpinningLoader from "../../../components/SpinningLoader/SpinningLoader";
import { useDebounce } from "use-debounce";

interface Metric {
  id: number;
  name: string;
  measure: number;
  numerator: any;
  denominator: any;
  min_value: number;
  max_value: number;
  unit: any;
}

const MetricsDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const { measureOptions } = useMetricContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedCard, setSelectedCard] = useState<number | undefined>(
    undefined
  );
  const [isCreatedByMe, setIsCreatedByMe] = useState(false);
  const [isAddMetricPopupOpen, setIsAddMetricPopupOpen] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const isFirstRender = useRef(true);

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
    fetchMetrics();
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchsearchedMetrics(debouncedSearch);
  }, [debouncedSearch]);

  const fetchsearchedMetrics = (query: string) => {
    setLoading(true);

    apiGet(
      `${API.GET_SEARCHED_METRIC}?search_query=${encodeURIComponent(query)}`
    )
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          const metricsData = response?.data.metrics || [];
          setMetrics(metricsData);
          showAlert("Metrics fetched successfully.", "success");
        } else {
          setMetrics([]);
          showAlert(message || "No matching metrics found.", "error");
        }
      })
      .catch(() => {
        setMetrics([]);
        showAlert("Error searching metrics. Please try again.", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const fetchMetrics = (createdByMe: boolean = false) => {
    setLoading(true);

    const url = `${API.GET_ALL_METRICS_API}?created_by_me=${createdByMe}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const metricsData = response?.data.metrics || [];
          setMetrics(metricsData);
          showAlert("Metrics fetched successfully.", "success");
        } else {
          setMetrics([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setMetrics([]);
        showAlert("Error fetching metrics. Please try again later.", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    index: number
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedCard(index);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedCard(undefined);
  };

  const handleAddMetric = () => {
    setIsAddMetricPopupOpen(true);
    handleMenuClose();
  };

  const handleEditClick = () => {
    if (selectedCard !== undefined) {
      setIsEditing(true);
      setIsAddMetricPopupOpen(true);
    }
    setAnchorEl(null);
  };

  const handleDeleteClick = () => {
    setOpenConfirm(true);
  };

  const handleConfirmDelete = () => {
    setIsDeleting(true);
    if (!selectedCard) {
      showAlert("Invalid metric ID.", "error");
      return;
    }

    apiDelete(`${API.DELETE_METRIC_API}/${selectedCard}`)
      .then((response) => {
        const statusCode = response?.status?.code;
        const message = response?.status?.message;

        if (statusCode === 1000) {
          showAlert("Metric deleted successfully.", "success");
          handleMenuClose();
          fetchMetrics();
        } else {
          showAlert(message || "Failed to delete metric.", "error");
        }
      })
      .catch(() => {
        showAlert("Failed to delete metric. Please try again.", "error");
      })
      .finally(() => {
        setIsDeleting(false);
        setOpenConfirm(false);
      });
  };

  const handleCreatedByMe = () => {
    setIsCreatedByMe(!isCreatedByMe);
    fetchMetrics(!isCreatedByMe);
  };

  return (
    <Box className="metrics-dashboard">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="dashboard-header">
        <Typography variant="h6" className="dashboard-title">
          Metrics Dashboard
        </Typography>
        <Box className="dashboard-actions">
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search metrics..."
            autoComplete="off"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            inputProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="search-icon" />
                  </InputAdornment>
                ),
                endAdornment: search && (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setSearch("")}>
                      <Close />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: { borderRadius: 2 },
              },
            }}
            className="search-bar"
          />
          <Button
            variant="outlined"
            startIcon={<PersonIcon />}
            className="created-by-me"
            onClick={handleCreatedByMe}
          >
            Created by Me
          </Button>
        </Box>
      </Box>

      {loading ? (
        <Box className="loading-container">
          <Loader />
        </Box>
      ) : metrics.length === 0 ? (
        <Box className="no-workout-container">
          <Typography variant="h6" color="textSecondary">
            No metrics available.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {metrics.map((item, index) => (
            <Grid key={index} xs={12} md={4} lg={3}>
              <Card className="metric-card">
                <CardContent>
                  <Box className="card-header">
                    <Typography variant="subtitle2" className="metric-title">
                      {item.name}
                    </Typography>
                    <IconButton
                      onClick={(e) => handleMenuOpen(e, item.id)}
                      className="menu-icon"
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  <Box
                    className={`metric-badge ${
                      item.measure === 1 ? "percentage" : "score"
                    }`}
                  >
                    {measureOptions.find((option) => option.id === item.measure)
                      ?.name || "Unknown"}
                  </Box>

                  {item.measure === 1 && (
                    <Box className="metric-features">
                      <Typography variant="body2" className="metric-value">
                        <strong>Numerator:</strong>{" "}
                        {typeof item.numerator === "string"
                          ? JSON.parse(item.numerator)?.name
                          : item.numerator?.name}
                      </Typography>
                      <Typography variant="body2" className="metric-value">
                        <strong>Denominator:</strong>{" "}
                        {typeof item.denominator === "string"
                          ? JSON.parse(item.denominator)?.name
                          : item.denominator?.name}
                      </Typography>
                    </Box>
                  )}

                  {item.measure === 2 && (
                    <Box className="metric-features">
                      <Typography variant="body2" className="metric-value">
                        <strong>Range:</strong> {item.min_value} -{" "}
                        {item.max_value}
                      </Typography>
                      <Typography variant="body2" className="metric-value">
                        <strong>Unit:</strong>{" "}
                        {typeof item.unit === "string"
                          ? JSON.parse(item.unit)?.unitName
                          : item.unit?.unitName}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Fab color="primary" className="add-metric-fab" onClick={handleAddMetric}>
        <AddIcon />
      </Fab>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEditClick}>Edit</MenuItem>
        <MenuItem onClick={handleDeleteClick}>Delete</MenuItem>

        <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
          <DialogTitle>
            Delete Workout
            <IconButton
              edge="end"
              onClick={() => setOpenConfirm(false)}
              aria-label="close"
              sx={{
                position: "absolute",
                right: 15,
                top: 5,
              }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            Are you sure you want to delete this metric?
          </DialogContent>
          <DialogActions className="dialog-actions">
            <Button
              onClick={() => setOpenConfirm(false)}
              color="primary"
              variant="outlined"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              variant="contained"
              className="delete-workout"
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Menu>

      {(isAddMetricPopupOpen || isEditing) && (
        <AddMetricPopup
          open={isAddMetricPopupOpen}
          onClose={() => {
            setIsAddMetricPopupOpen(false);
            setIsEditing(false);
            setSelectedCard(undefined);
          }}
          onCreate={() => fetchMetrics()}
          metricId={isEditing ? selectedCard : undefined}
        />
      )}
      {isDeleting && (
        <Box className="spinning-loader">
          <SpinningLoader />
        </Box>
      )}
    </Box>
  );
};

export default MetricsDashboard;