import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    TextField,
    InputAdornment,
    FormControl,
    Select,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Avatar,
    Link,
    Typography,
    SelectChangeEvent,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    CircularProgress,
    Pagination,
} from "@mui/material";
import {
    Assignment,
    ListAlt,
    Close,
    Star,
    FilterList,
    AccessTime,
    ArrowDropDown,
} from "@mui/icons-material";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { useDebounce } from "use-debounce";
import searchGif from "../../../../../assets/media/gif/search.gif";
import { apiGet } from "../../../../../services/ApiServices";
import * as API from "../../../../../constants/api";
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./DataStructure.scss";

dayjs.extend(customParseFormat);

interface DataStructureProps {
    branchId: number;
}
interface FeedbackResponse {
    id: number;
    sNo: number;
    memberName: string;
    memberAvatar: string;
    memberId: string;
    date: string;
    serviceType: string;
    feedbackName: string;
    comments: string;
    serviceRating: number;
    employeeRating: number;
    sentimentRating: number;
    assignedTask: string | null;
}

const mockFeedbackData = [
    {
        id: 1,
        sNo: 1,
        memberName: "Nithish",
        memberAvatar: "/static/images/avatar/1.jpg",
        memberId: "848392",
        date: "16/05/2025",
        serviceType: "PT Session",
        feedbackName: "Feedback-1 (Transformation)",
        comments: "Loving the app's new features, especially the workout tracker. It's very intuitive and helps me stay on track with my fitness goals. However, I wish there was a dark mode.",
        serviceRating: 2.9,
        employeeRating: 3.8,
        sentimentRating: 2.3,
        assignedTask: "#TK1234",
    },
    {
        id: 2,
        sNo: 2,
        memberName: "Kalaivani",
        memberAvatar: "/static/images/avatar/2.jpg",
        memberId: "848393",
        date: "16/05/2025",
        serviceType: "Classes",
        feedbackName: "Feedback-2 (Zumba)",
        comments: "The class was so energetic and the instructor was amazing! It was a great workout and I'll definitely be coming back for more. The music was also on point.",
        serviceRating: 4.5,
        employeeRating: 4.0,
        sentimentRating: 4.1,
        assignedTask: null,
    },
    {
        id: 3,
        sNo: 3,
        memberName: "Dharshan",
        memberAvatar: "/static/images/avatar/3.jpg",
        memberId: "000007",
        date: "07/05/2025",
        serviceType: "Survey",
        feedbackName: "Feedback-3",
        comments: "Just it is awesome, nothing more to say. The facilities are clean and the staff is friendly. A great place to work out.",
        serviceRating: 4.5,
        employeeRating: 4.0,
        sentimentRating: 4.1,
        assignedTask: null,
    },
];

const DataStructure: React.FC<DataStructureProps> = ({ branchId }) => {
    const [feedbackData, setFeedbackData] = useState<FeedbackResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearchQuery] = useDebounce(searchQuery, 500);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [isCommentPopupOpen, setIsCommentPopupOpen] = useState(false);
    const [selectedComment, setSelectedComment] = useState("");
    const [isAlertVisible, setIsAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("error");

    const [filters, setFilters] = useState<{
        dateRange: Dayjs | null;
        serviceType: string;
        sortBy: string;
        tasks: string;
    }>({
        dateRange: null,
        serviceType: "",
        sortBy: "",
        tasks: "",
    });

    const showAlert = useCallback((message: string, severity: "error" | "warning" | "info" | "success") => {
        setAlertMessage(message);
        setAlertSeverity(severity);
        setIsAlertVisible(true);
    }, []);

    const fetchFeedbackResponses = useCallback(() => {
        if (!branchId) return;
        setLoading(true);

        const params = new URLSearchParams();
        params.append('branchId', branchId.toString());
        params.append('page', page.toString());
        params.append('limit', '10');
        if (debouncedSearchQuery) params.append('search', debouncedSearchQuery);
        if (filters.dateRange) params.append('date', filters.dateRange.format('YYYY-MM-DD'));
        if (filters.serviceType) params.append('serviceType', filters.serviceType);
        if (filters.tasks) params.append('taskStatus', filters.tasks);
        if (filters.sortBy) params.append('sortBy', filters.sortBy);

        apiGet(`${API.GET_FEEDBACK_RESPONSES_API}?${params.toString()}`)
            .then(response => {
                if (response.status.code === 1000 && response.data) {
                    const formattedData = response.data.items.map((item: any, index: number) => ({
                        id: item.id,
                        sNo: (page - 1) * 10 + index + 1,
                        memberName: item.memberInfo.name,
                        memberAvatar: item.memberInfo.avatar,
                        memberId: item.memberInfo.id,
                        date: dayjs(item.submittedOn).format('DD/MM/YYYY'),
                        serviceType: item.serviceType,
                        feedbackName: item.feedbackName,
                        comments: item.comments,
                        serviceRating: item.ratings.service,
                        employeeRating: item.ratings.employee,
                        sentimentRating: item.ratings.sentiment,
                        assignedTask: item.assignedTask,
                    }));
                    setFeedbackData(formattedData);
                    setTotalPages(response.data.pagination.pages || 0);
                } else {
                    setFeedbackData([]);
                    setTotalPages(0);
                    showAlert(response.status.message || 'Failed to fetch feedback responses.', 'error');
                }
            })
            .catch(error => {
                setFeedbackData([]);
                setTotalPages(0);
                showAlert(error.message || 'An error occurred while fetching responses.', 'error');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [branchId, page, debouncedSearchQuery, filters, showAlert]);

    useEffect(() => {
        fetchFeedbackResponses();
    }, [fetchFeedbackResponses]);

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        const { name, value } = event.target;
        setFilters((prev) => ({ ...prev, [name as string]: value }));
        setPage(1);
    };

    const handleDateChange = (newValue: Dayjs | null) => {
        setFilters((prev) => ({ ...prev, dateRange: newValue }));
        setPage(1);
    };

    const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
        setPage(value);
    };

    const handleOpenCommentPopup = (comment: string) => {
        setSelectedComment(comment);
        setIsCommentPopupOpen(true);
    };

    const handleCloseCommentPopup = () => {
        setIsCommentPopupOpen(false);
        setSelectedComment("");
    };

    const processedData = mockFeedbackData
        .filter(row => {
            const dateFilter = filters.dateRange;
            if (dateFilter && !dayjs(row.date, 'DD/MM/YYYY').isSame(dateFilter, 'day')) {
                return false;
            }
            const serviceTypeFilter = filters.serviceType;
            if (serviceTypeFilter && row.serviceType !== serviceTypeFilter) {
                return false;
            }
            const tasksFilter = filters.tasks;
            if (tasksFilter === 'assigned' && !row.assignedTask) {
                return false;
            }
            if (tasksFilter === 'not_assigned' && row.assignedTask) {
                return false;
            }
            return true;
        })
        .sort((a, b) => {
            const sortBy = filters.sortBy;
            if (!sortBy) return 0;

            switch (sortBy) {
                case "name_asc":
                    return a.memberName.localeCompare(b.memberName);
                case "name_desc":
                    return b.memberName.localeCompare(a.memberName);
                case "id_asc":
                    return parseInt(a.memberId, 10) - parseInt(b.memberId, 10);
                case "id_desc":
                    return parseInt(b.memberId, 10) - parseInt(a.memberId, 10);
                case "feedback_asc":
                    return a.feedbackName.localeCompare(b.feedbackName);
                case "feedback_desc":
                    return b.feedbackName.localeCompare(a.feedbackName);
                default:
                    return 0;
            }
        });

    return (
        <Paper className="data-structure-paper" elevation={2}>
            <Box className="filter-bar">
                <CustomAlert
                    message={alertMessage}
                    severity={alertSeverity}
                    isVisible={isAlertVisible}
                    onClose={() => setIsAlertVisible(false)}
                />
                <TextField
                    variant="outlined"
                    size="small"
                    placeholder="Search..."
                    autoComplete="off"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-bar"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <img src={searchGif} alt="search" className="search-icon" />
                            </InputAdornment>
                        ),
                        endAdornment: searchQuery && (
                            <InputAdornment position="end">
                                <IconButton onClick={() => setSearchQuery("")} size="small">
                                    <Close />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
                <Box className="right-filters">
                    <FormControl size="small" className="filter-select">
                        <Select
                            value={filters.sortBy}
                            onChange={handleFilterChange}
                            name="sortBy"
                            displayEmpty
                        >
                            <MenuItem value="">
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <FilterList fontSize="small" /> Sort
                                </Box>
                            </MenuItem>
                            <MenuItem value="name_asc">Name (A → Z)</MenuItem>
                            <MenuItem value="name_desc">Name (Z → A)</MenuItem>
                            <MenuItem value="id_asc">Member ID (Ascending)</MenuItem>
                            <MenuItem value="id_desc">Member ID (Descending)</MenuItem>
                            <MenuItem value="feedback_asc">Feedback Name (A → Z)</MenuItem>
                            <MenuItem value="feedback_desc">Feedback Name (Z → A)</MenuItem>
                        </Select>
                    </FormControl>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            value={filters.dateRange}
                            onChange={handleDateChange}
                            format="DD/MM/YYYY"
                            slots={{
                                openPickerIcon: ArrowDropDown
                            }}
                            slotProps={{
                                actionBar: {
                                    actions: ['clear'],
                                },
                                textField: {
                                    placeholder: "Select Date",
                                    size: 'small',
                                    className: 'filter-select',
                                    sx: {
                                        width: '180px',
                                        '& .MuiInputBase-input::placeholder': {
                                            color: 'rgba(0, 0, 0, 1)',
                                            opacity: 1,
                                        },
                                    },
                                    InputProps: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <AccessTime fontSize="small" />
                                            </InputAdornment>
                                        ),
                                    }
                                }
                            }}
                        />
                    </LocalizationProvider>
                    <FormControl size="small" className="filter-select">
                        <Select
                            value={filters.serviceType}
                            onChange={handleFilterChange}
                            name="serviceType"
                            displayEmpty
                        >
                            <MenuItem value="">
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <ListAlt fontSize="small" /> Service Type
                                </Box>
                            </MenuItem>
                            <MenuItem value="PT Session">PT Session</MenuItem>
                            <MenuItem value="Classes">Classes</MenuItem>
                            <MenuItem value="Survey">Survey</MenuItem>
                            <MenuItem value="Wallet">Wallet</MenuItem>
                            <MenuItem value="Campaign">Campaign</MenuItem>
                            <MenuItem value="Offers">Offers</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" className="filter-select">
                        <Select
                            value={filters.tasks}
                            onChange={handleFilterChange}
                            name="tasks"
                            displayEmpty
                        >
                            <MenuItem value="">
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <Assignment fontSize="small" /> Tasks
                                </Box>
                            </MenuItem>
                            <MenuItem value="assigned">Assigned</MenuItem>
                            <MenuItem value="not_assigned">Not Assigned</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </Box>

            <TableContainer className="table-container">
                <Table sx={{ minWidth: 650 }} aria-label="feedback table">
                    <TableHead className="table-head">
                        <TableRow>
                            <TableCell className="table-cell">S.No</TableCell>
                            <TableCell className="table-cell">Member Name</TableCell>
                            <TableCell className="table-cell">Member ID</TableCell>
                            <TableCell className="table-cell">Feedback Date</TableCell>
                            <TableCell className="table-cell">Service Type</TableCell>
                            <TableCell className="table-cell">Feedback Name</TableCell>
                            <TableCell className="table-cell">Comments</TableCell>
                            <TableCell className="table-cell">Service</TableCell>
                            <TableCell className="table-cell">Employee</TableCell>
                            <TableCell className="table-cell">Sentiment</TableCell>
                            <TableCell className="table-cell">Assigned Task</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody className="table-body">
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={11} align="center">
                                    <CircularProgress />
                                </TableCell>
                            </TableRow>
                        ) : feedbackData.length > 0 ? (
                            feedbackData.map((row) => (
                                <TableRow key={row.id}>
                                    <TableCell className="table-cell">{row.sNo}</TableCell>
                                    <TableCell className="table-cell">
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <Avatar
                                                src={row.memberAvatar}
                                                sx={{ width: 28, height: 28 }}
                                            />
                                            {row.memberName}
                                        </Box>
                                    </TableCell>
                                    <TableCell className="table-cell">{row.memberId}</TableCell>
                                    <TableCell className="table-cell">{row.date}</TableCell>
                                    <TableCell className="table-cell">{row.serviceType}</TableCell>
                                    <TableCell className="table-cell">
                                        {row.feedbackName}
                                    </TableCell>
                                    <TableCell className="table-cell comments-cell">
                                        <Typography
                                            onClick={() => handleOpenCommentPopup(row.comments)}
                                            className="comment-text"
                                            title="Click to see full comment"
                                        >
                                            {row.comments}
                                        </Typography>
                                    </TableCell>
                                    <TableCell className="table-cell">
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Star sx={{ color: '#FFD700', fontSize: '1.1rem' }} />
                                            <Typography variant="body2">{row.serviceRating} / 5</Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell className="table-cell">
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Star sx={{ color: '#FFD700', fontSize: '1.1rem' }} />
                                            <Typography variant="body2">{row.employeeRating} / 5</Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell className="table-cell">
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <Star sx={{ color: '#FFD700', fontSize: '1.1rem' }} />
                                            <Typography variant="body2">{row.sentimentRating} / 5</Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell className="table-cell" sx={{ textAlign: 'center' }}>
                                        {row.assignedTask ? (
                                            <Link href="#" underline="hover">
                                                {row.assignedTask}
                                            </Link>
                                        ) : (
                                            "---"
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={11} align="center">
                                    No feedback responses found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                variant="outlined"
                shape="rounded"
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
            <Dialog onClose={handleCloseCommentPopup} open={isCommentPopupOpen} maxWidth="sm" fullWidth>
                <DialogTitle>Full Comment</DialogTitle>
                <IconButton
                    aria-label="close"
                    onClick={handleCloseCommentPopup}
                    sx={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        color: (theme) => theme.palette.grey[500],
                    }}
                >
                    <Close />
                </IconButton>
                <DialogContent dividers>
                    <Typography gutterBottom>
                        {selectedComment}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseCommentPopup}>Close</Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
};

export default DataStructure;