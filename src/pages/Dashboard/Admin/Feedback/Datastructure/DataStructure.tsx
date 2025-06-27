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
    Rating,
    Link,
    Typography,
    SelectChangeEvent,
    IconButton,
} from "@mui/material";
import {
    CalendarToday,
    SentimentSatisfiedAlt,
    Assignment,
    ListAlt,
    Close,
} from "@mui/icons-material";
import searchGif from "../../../../../assets/media/gif/search.gif";
import "./DataStructure.scss";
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
        serviceType: "PT session",
        comments: "Loving the app's...",
        rating: 2,
        sentiment: "Negative",
        score: 40,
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
        comments: "The Class was so...",
        rating: 4,
        sentiment: "Positive",
        score: 80,
        assignedTask: null,
    },
    {
        id: 3,
        sNo: 3,
        memberName: "Dharshan",
        memberAvatar: "/static/images/avatar/3.jpg",
        memberId: "000007",
        date: "07/05/2025",
        serviceType: "Classes",
        comments: "Just it is awesome ...",
        rating: 5,
        sentiment: "Neutral",
        score: 90,
        assignedTask: null,
    },
];

const DataStructure: React.FC<DataStructureProps> = ({ branchId }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState({
        dateRange: "",
        serviceType: "",
        sentiment: "",
        scoreRange: "",
        tasks: "",
    });
    useEffect(() => {
        console.log("Selected Branch ID in DataStructure:", branchId);
    }, [branchId]);

    const handleFilterChange = (event: SelectChangeEvent<string>) => {
        const { name, value } = event.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };
    const filteredData = mockFeedbackData.filter(row => {
        if (filters.sentiment && row.sentiment !== filters.sentiment) {
            return false;
        }
        // Add other filters here as needed
        return true;
    });
    const getSentimentClass = (sentiment: string) => {
        switch (sentiment) {
            case "Positive":
                return "sentiment-positive";
            case "Negative":
                return "sentiment-negative";
            case "Neutral":
                return "sentiment-neutral";
            default:
                return "";
        }
    };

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
                            value={filters.dateRange}
                            onChange={handleFilterChange}
                            name="dateRange"
                            displayEmpty
                        >
                            <MenuItem value="">
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <CalendarToday fontSize="small" /> Date Range
                                </Box>
                            </MenuItem>
                        </Select>
                    </FormControl>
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
                        </Select>
                    </FormControl>
                    <FormControl size="small" className="filter-select">
                        <Select
                            value={filters.sentiment}
                            onChange={handleFilterChange}
                            name="sentiment"
                            displayEmpty
                        >
                            <MenuItem value="">
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <SentimentSatisfiedAlt fontSize="small" /> Sentiment
                                </Box>
                            </MenuItem>
                            <MenuItem value="Positive">Positive</MenuItem>
                            <MenuItem value="Negative">Negative</MenuItem>
                            <MenuItem value="Neutral">Neutral</MenuItem>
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
                            <TableCell className="table-cell">Date</TableCell>
                            <TableCell className="table-cell">Service Type</TableCell>
                            <TableCell className="table-cell">Comments</TableCell>
                            <TableCell className="table-cell">Rating</TableCell>
                            <TableCell className="table-cell">Sentiment</TableCell>
                            {/* <TableCell>Score (%)</TableCell> */}
                            <TableCell className="table-cell">Assigned Task</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody className="table-body">
                        {filteredData.map((row) => (
                            <TableRow key={row.id}>
                                <TableCell className="table-cell">{row.sNo}</TableCell>
                                <TableCell className="table-cell">
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Avatar
                                            // alt={row.memberName}
                                            src={row.memberAvatar}
                                            sx={{ width: 28, height: 28 }}
                                        />
                                        {row.memberName}
                                    </Box>
                                </TableCell>
                                <TableCell className="table-cell">{row.memberId}</TableCell>
                                <TableCell className="table-cell">{row.date}</TableCell>
                                <TableCell className="table-cell">{row.serviceType}</TableCell>
                                <TableCell className="table-cell">{row.comments}</TableCell>
                                <TableCell className="table-cell">
                                    <Rating name="read-only" value={row.rating} readOnly />
                                </TableCell>
                                <TableCell className="table-cell">
                                    <Typography
                                        className={getSentimentClass(row.sentiment)}
                                    >
                                        {row.sentiment}
                                    </Typography>
                                </TableCell>
                                {/* <TableCell>{row.score}%</TableCell> */}
                                <TableCell className="table-cell">
                                    {row.assignedTask ? (
                                        <Link href="#" underline="hover">
                                            {row.assignedTask}
                                        </Link>
                                    ) : (
                                        "Not Assigned"
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    );
};

export default DataStructure;