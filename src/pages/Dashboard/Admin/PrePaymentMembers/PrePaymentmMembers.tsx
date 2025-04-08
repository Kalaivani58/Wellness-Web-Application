import React, { useEffect, useState, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  InputAdornment,
  Pagination,
  MenuItem,
  Autocomplete,
  Checkbox,
  ListItemText,
  LinearProgress,
  Chip,
} from "@mui/material";
import {
  Add,
  Phone,
  CheckBoxOutlined,
  CheckBoxOutlineBlankOutlined,
  Close,
  EqualizerOutlined,
} from "@mui/icons-material";
import "./PrePaymentMembers.scss";
import searchGif from "../../../../assets/media/gif/search.gif";
import AddNewLead from "../AddNewLead/AddNewLead";
import { apiGet, apiPost, apiPut } from "../../../../services/ApiServices";
import * as API from "../../../../constants/api";
import CustomAlert from "../../../../components/Alert/CustomAlert";
// import AddNewFunnelStage from "../AddNewFunnelStage/AddNewFunnelStage";
import { useUserContext } from "../../../../context/UserContext";
import { useDebounce } from "use-debounce";
import LeadDetails from "../LeadDetails/LeadDetails";
import FunnelStagesAnalytics from "../FunnelStagesAnalytics/FunnelStagesAnalytics";
import OnCallDetails from "../OnCallDetails/OnCallDetails";

interface Checklist {
  id: number;
  itemName: string;
}

interface FunnelStage {
  id: number;
  name: string;
  isActive: boolean;
  position: number;
  branchId: number;
  checklists: Checklist[];
}

interface Branch {
  branch_id: number;
  name: string;
}

interface Entity {
  entity_id: number;
  entity_name: string;
}

interface SelectedFilters {
  entity: number | undefined;
  branch: number[];
  funnelStage: number[];
}

interface Lead {
  id: number;
  name: string;
  phoneNumber: string;
  whatsappNumber: string;
  appDownloaded: boolean;
  source: { id: number; name: string } | null;
  currentStageId: number;
  isSalesWon: boolean;
  recentCallId?: number;
  branchId: number;
  assignedTo?: number;
  followUpDate: string;
}

interface LeadResponse {
  total: number;
  page: number;
  pageSize: number;
  leads: Lead[];
}

const PrepaymentManagement = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalLeads, setTotalLeads] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch] = useDebounce(searchQuery, 500);
  const isFirstRender = useRef(true);
  const [funnelStages, setFunnelStages] = useState<FunnelStage[]>([]);
  const { userRole } = useUserContext();
  const [newFunnelStagePosition, setNewFunnelStagePosition] = useState<
    number | null
  >(null);
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [isLeadDetailsOpen, setIsLeadDetailsOpen] = useState(false);
  const [isAddNewLeadOpen, setIsAddNewLeadOpen] = useState(false);
  const [isOnCallDetailsOpen, setIsOnCallDetailsOpen] = useState(false);
  const [isAddingNewStage, setIsAddingNewStage] = useState(false);
  const [isFunnelStagesAnalyticsOpen, setIsFunnelStagesAnalyticsOpen] =
    useState(false);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    entity: undefined,
    branch: [],
    funnelStage: [],
  });

  const [branches, setBranches] = useState<Branch[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);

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
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchLeads({
      page: currentPage,
      searchQuery: debouncedSearch,
      branchId: selectedFilters.branch,
      entityId: selectedFilters.entity,
      currentStageId: selectedFilters.funnelStage,
    });
  }, [debouncedSearch]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    fetchLeads({
      page: newPage,
      searchQuery: debouncedSearch,
      branchId: selectedFilters.branch,
      entityId: selectedFilters.entity,
      currentStageId: selectedFilters.funnelStage,
    });
  };

  useEffect(() => {
    if (userRole === "superadmin") {
      fetchEntities();
      fetchBranches();
      fetchFunnelStages();
    } else if (userRole === "admin") {
      fetchBranches();
      fetchFunnelStages();
    } else {
      fetchFunnelStages();
    }

    fetchLeads({});
  }, []);

  const fetchLeads = ({
    page = 1,
    pageSize = 10,
    searchQuery,
    branchId,
    entityId,
    currentStageId,
  }: {
    page?: number;
    pageSize?: number;
    searchQuery?: string;
    branchId?: number[];
    entityId?: number;
    currentStageId?: number[];
  }) => {
    const requestBody = {
      page,
      pageSize,
      ...(searchQuery && { searchQuery }),
      ...(branchId && { branchId }),
      ...(entityId && { entityId }),
      ...(currentStageId && { currentStageId }),
    };

    apiPost(API.GET_LEADS, requestBody)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const data: LeadResponse = response?.data;
          setLeads(data?.leads || []);
          setTotalLeads(data?.total || 0);
        } else {
          setLeads([]);
          setTotalLeads(0);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setLeads([]);
        setTotalLeads(0);
        showAlert(
          "Error occurred while fetching leads. Please try again.",
          "error"
        );
      });
  };

  const fetchFunnelStages = () => {
    const { entity, branch } = selectedFilters;

    const queryParams = new URLSearchParams();

    if (branch.length > 0) {
      branch.forEach((b) => queryParams.append("branchId", b.toString()));
    }

    if (entity) {
      queryParams.append("entityId", entity.toString());
    }

    const url = `${API.GET_FUNNEL_STAGES}?${queryParams.toString()}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          setFunnelStages(response?.data.stages || []);
        } else {
          setFunnelStages([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setFunnelStages([]);
        showAlert(
          "Error occurred while fetching funnel stages. Please try again.",
          "error"
        );
      });
  };

  const fetchBranches = (searchQuery: string = "") => {
    const url = `${API.GET_BRANCHES_LIST}?searchQuery=${encodeURIComponent(
      searchQuery
    )}`;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const branchesList = response?.data.branches;

          setBranches(branchesList);
        } else {
          setBranches([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setBranches([]);
        showAlert(
          "Error occurred while fetching branches. Please try again.",
          "error"
        );
      });
  };

  const fetchEntities = () => {
    const url = API.GET_ENTITIES;

    apiGet(url)
      .then((response) => {
        const statusCode: number = response?.status?.code;
        const message: string = response?.status?.message;

        if (statusCode === 1000) {
          const entitiesList = response?.data.entities;
          setEntities(entitiesList);
        } else {
          setEntities([]);
          showAlert(message, "error");
        }
      })
      .catch(() => {
        setEntities([]);
        showAlert(
          "Error occurred while fetching active entities. Please try again.",
          "error"
        );
      });
  };

  const handleNewFunnelStageCreate = () => {
    setNewFunnelStagePosition(null);
    fetchFunnelStages();
    setSelectedFilters({ entity: undefined, branch: [], funnelStage: [] });
    setSearchQuery("");
    fetchLeads({});
  };

  const handleNewLeadCreate = () => {
    fetchFunnelStages();
    setSelectedFilters({ entity: undefined, branch: [], funnelStage: [] });
    setSearchQuery("");
    fetchLeads({});
  };

  const handleAddStage = (position: number) => {
    setIsAddingNewStage(true);
    setNewFunnelStagePosition(position);
  };

  const handleOpenPopup = () => {
    setIsAddNewLeadOpen(true);
    console.log("yes");
  };

  const handleLeadNameClick = (leadId: number) => {
    setIsLeadDetailsOpen(true);
    setSelectedLeadId(leadId);
  };

  const metrics = [
    { title: "Lead to sale conversion", value: 82, color: "red" },
    { title: "Drop off score", value: 50, color: "pink" },
    { title: "Call efficiency score", value: 12, color: "green" },
  ];

  return (
    <Box className="prepayment-management">
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="header">
        <Typography variant="h5">Pre-payment members</Typography>

        <Box className="branches-filter">
          {userRole === "superadmin" && (
            <Box sx={{ width: "17rem" }}>
              <Autocomplete
                size="small"
                options={entities || []}
                getOptionLabel={(option) => option.entity_name || ""}
                value={
                  entities.find(
                    (entity) => entity.entity_id === selectedFilters.entity
                  ) || null
                }
                onChange={(event, newValue) =>
                  setSelectedFilters((prevFilters) => ({
                    ...prevFilters,
                    entity: newValue ? newValue.entity_id : undefined,
                  }))
                }
                renderOption={(props, option) => (
                  <MenuItem {...props} key={option.entity_id}>
                    <ListItemText primary={option.entity_name} />
                  </MenuItem>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Select Entity" />
                )}
              />
            </Box>
          )}

          {(userRole === "superadmin" || userRole === "admin") && (
            <Box sx={{ width: "17rem" }}>
              <Autocomplete
                size="small"
                fullWidth
                multiple
                options={branches || []}
                getOptionLabel={(option) => option.name || ""}
                value={branches.filter((branch) =>
                  selectedFilters.branch.includes(branch.branch_id)
                )}
                onChange={(event, newValue) =>
                  setSelectedFilters((prevFilters) => ({
                    ...prevFilters,
                    branch: newValue.map((branch) => branch.branch_id),
                  }))
                }
                disableCloseOnSelect
                renderOption={(props, option, { selected }) => (
                  <MenuItem {...props} key={option.branch_id}>
                    <Checkbox checked={selected} />
                    <ListItemText primary={option.name} />
                  </MenuItem>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Branches" />
                )}
              />
            </Box>
          )}

          <Tooltip title="Analytics" arrow placement="top">
            <IconButton>
              <EqualizerOutlined
                sx={{
                  cursor: "pointer",
                  color: "white",
                  backgroundColor: "#dc362e",
                  padding: "0.3rem",
                  borderRadius: "0.3rem",
                  fontSize: "1.8rem",
                }}
              />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: "1.5rem",
          justifyContent: "space-between",
          width: "100%",
          marginBottom: "1.5rem",
        }}
      >
        {metrics.map((metric, index) => (
          <Box
            sx={{
              flex: "1 1 150px",
              // maxWidth: "500px",
              backgroundColor: "#f9f9f9",
              padding: "1rem",
              borderRadius: "0.5rem",
              boxShadow: "0px 6px 10px rgba(0, 0, 0, 0.1)",
              display: "flex",
              flexDirection: "column",
              textAlign: "center",
              gap: "1.5rem",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body1">{metric.title}</Typography>
              <Typography
                variant="h5"
                sx={{ color: "#dc362e", fontWeight: "bold" }}
              >
                {metric.value}%
              </Typography>
            </Box>

            <LinearProgress
              variant="determinate"
              value={metric.value}
              sx={{
                width: "100%",
                height: "0.55rem",
                borderRadius: "4px",
                backgroundColor: "#f5bfbf",
                "& .MuiLinearProgress-bar": { backgroundColor: "#dc362e" },
              }}
            />
          </Box>
        ))}
      </Box>

      <Box className="filter-container">
        <Box className="filters">
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search lead..."
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchGif} alt="search" className="search-icon" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setSearchQuery("")}>
                      <Close />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: { borderRadius: 1 },
              },
            }}
            className="search-bar"
          />

          <Box sx={{ width: "17rem" }}>
            <Autocomplete
              size="small"
              multiple
              fullWidth
              options={funnelStages || []}
              getOptionLabel={(option) => option.name || ""}
              value={funnelStages.filter((stage) =>
                selectedFilters.funnelStage.includes(stage.id)
              )}
              onChange={(event, newValue) =>
                setSelectedFilters((prevFilters) => ({
                  ...prevFilters,
                  funnelStage: newValue.map((stage) => stage.id),
                }))
              }
              disableCloseOnSelect
              renderOption={(props, option, { selected }) => (
                <MenuItem {...props} key={option.id}>
                  <Checkbox checked={selected} />
                  <ListItemText primary={option.name} />
                </MenuItem>
              )}
              renderInput={(params) => (
                <TextField {...params} label="Funnel Stages" />
              )}
            />
          </Box>
        </Box>

        <Box className="buttons-container">
          <Button
            variant="outlined"
            onClick={handleOpenPopup}
            className="lost-lead-button"
          >
            Lost Leads
          </Button>
          <Button
            variant="contained"
            endIcon={<Add />}
            onClick={handleOpenPopup}
            className="add-lead-button"
          >
            Add
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper} className="table-container">
        <Table>
          <TableHead>
            <TableRow className="summary-row">
              <TableCell colSpan={4} className="merged-cell">
                Call Adherence %
              </TableCell>
              {/* {columns.map((col) => (
                <TableCell key={col.key} className="score-cell">
                  {Math.floor(Math.random() * 100)}%{" "}
                </TableCell>
              ))} */}
              <TableCell className="score-cell"></TableCell>
            </TableRow>
            <TableRow className="headers-row">
              <TableCell>Source</TableCell>
              <TableCell>Center</TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>App Downloaded Status</TableCell>

              <TableCell className="stage-container">
                <span>Contact</span>
                {/* <Tooltip
                  title="Add a column to the right"
                  arrow
                  placement="top"
                >
                  <IconButton
                    className="add-icon"
                    onClick={() => handleAddStage(1)}
                  >
                    <Add fontSize="small" />
                  </IconButton>
                </Tooltip> */}
              </TableCell>

              {funnelStages.map((stage) => (
                <TableCell key={stage.id} className="stage-container">
                  <span>{stage.name}</span>
                  {/* <Tooltip
                    title="Add a column to the right"
                    arrow
                    placement="top"
                  >
                    <IconButton
                      className="add-icon"
                      onClick={() => handleAddStage(stage.position + 1)}
                    >
                      <Add fontSize="small" />
                    </IconButton>
                  </Tooltip> */}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.map((lead) => {
              const currentStage = funnelStages.find(
                (stage) => stage.id === lead.currentStageId
              );
              const currentPosition = currentStage ? currentStage.position : 0;

              return (
                <TableRow key={lead.id}>
                  <TableCell>{lead.source?.name}</TableCell>
                  <TableCell>
                    {branches.find(
                      (branch) => branch.branch_id === lead.branchId
                    )?.name || "N/A"}
                  </TableCell>
                  <TableCell
                    className="leadName"
                    onClick={() => handleLeadNameClick(lead.id)}
                  >
                    {lead.name}
                  </TableCell>
                  <TableCell>
                    {lead.appDownloaded ? (
                      <CheckBoxOutlined className="checked" />
                    ) : (
                      <CheckBoxOutlineBlankOutlined className="unchecked" />
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => setIsOnCallDetailsOpen(true)}>
                      <Phone />
                    </IconButton>
                  </TableCell>

                  {funnelStages.map((stage) => {
                    let stageClass = "";

                    if (stage.position < currentPosition) {
                      stageClass = "completed";
                    } else if (stage.position === currentPosition) {
                      stageClass = "current";
                    } else {
                      stageClass = "";
                    }

                    return (
                      <TableCell key={stage.id}>
                        {stageClass === "completed" ? (
                          <Chip
                            label="Completed"
                            color="success"
                            size="small"
                            className="completed"
                          />
                        ) : stageClass === "current" ? (
                          <Chip
                            label="Current"
                            color="primary"
                            size="small"
                            className="current"
                          />
                        ) : null}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Pagination
        variant="outlined"
        size="large"
        count={Math.ceil(totalLeads / pageSize)}
        page={currentPage}
        onChange={(_, newPage) => handlePageChange(newPage)}
        className="pagination"
        sx={{
          "& .MuiPaginationItem-page.Mui-selected": {
            borderColor: "#dc362e",
            color: "#dc362e",
            backgroundColor: "white",

            "&:hover": {
              color: "white",
              backgroundColor: "#dc362e",
            },
          },
          "& .MuiPaginationItem-previousNext": {
            borderColor: "white",
            "&:hover": {
              color: "#dc362e",
            },
          },
        }}
      />

      {isAddNewLeadOpen && (
        <AddNewLead
          open={isAddNewLeadOpen}
          onClose={() => setIsAddNewLeadOpen(false)}
          onCreate={() => handleNewLeadCreate()}
        />
      )}

      {isLeadDetailsOpen && (
        <LeadDetails
          open={isLeadDetailsOpen}
          onClose={() => setIsLeadDetailsOpen(false)}
          leadId={selectedLeadId}
        />
      )}

      {isFunnelStagesAnalyticsOpen && (
        <FunnelStagesAnalytics
          open={isFunnelStagesAnalyticsOpen}
          onClose={() => setIsFunnelStagesAnalyticsOpen(false)}
        />
      )}

      {/* {isAddingNewStage && (
        <AddNewFunnelStage
          open={isAddingNewStage}
          onClose={() => setIsAddingNewStage(false)}
          // position={newFunnelStagePosition}
          onCreate={() => handleNewFunnelStageCreate()}
        />
      )} */}

      {isOnCallDetailsOpen && (
        <OnCallDetails
          open={isOnCallDetailsOpen}
          onClose={() => setIsOnCallDetailsOpen(false)}
        />
      )}
    </Box>
  );
};

export default PrepaymentManagement;
