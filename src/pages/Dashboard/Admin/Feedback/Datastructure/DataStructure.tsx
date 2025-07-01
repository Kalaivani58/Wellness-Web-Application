import React, { useState, useEffect } from "react";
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
import searchGif from "../../../../../assets/media/gif/search.gif";
import "./DataStructure.scss";

dayjs.extend(customParseFormat);

interface DataStructureProps {
    branchId: number;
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
    const [searchQuery, setSearchQuery] = useState("");
    const [isCommentPopupOpen, setIsCommentPopupOpen] = useState(false);
    const [selectedComment, setSelectedComment] = useState("");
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

    useEffect(() => {
        console.log("Selected Branch ID in DataStructure:", branchId);
    }, [branchId]);

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        const { name, value } = event.target;
        setFilters((prev) => ({ ...prev, [name as string]: value }));
    };

    const handleDateChange = (newValue: Dayjs | null) => {
        setFilters((prev) => ({ ...prev, dateRange: newValue }));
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
            {/* Filter Bar */}
            <Box className="filter-bar">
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
                                    // The label is removed to prevent floating
                                    placeholder: "Select Date", // A placeholder is used instead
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
                            {/* <MenuItem value="">All</MenuItem> */}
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

            {/* Table */}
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
                        {processedData.map((row) => (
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
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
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