// BookingDashboard.tsx
import React from 'react';
import BookingClassesAnalytics from './BookingClassesAnalytics/BookingClassesAnalytics';
import TopClassesChart from './TopClassesChart/TopClassesChart';
import './BookingDashboard.scss'; // Add SCSS for styling
import BookingPatternChart from './BookingPatternChart/BookingPatternChart';
import BookingTypeChart from './BookingTypeChart/BookingTypeChart';
import AttendanceChart from './AttendanceChart/AttendanceChart';
import FeedbackChart from './FeedbackChart/FeedbackChart';
import BookingTrendChart from './BookingTrendChart/BookingTrendChart';
import PeakHoursChart from './PeakHoursChart/PeakHoursChart';
import {Box} from '@mui/material'
import ClassCancellationCard from './ClassCancellationCard/ClassCancellationCard';

const BookingDashboard:React.FC = () => {
    return (
        <>
        <Box className="booking-dashboard">
            <BookingClassesAnalytics />
            <ClassCancellationCard/>
            <TopClassesChart />
        </Box>
        <Box className="booking-dashboard-middle">
                <BookingPatternChart />
                <BookingTypeChart/>
                <AttendanceChart/>
            </Box>

             <Box className="booking-dashboard-bottom">
                <FeedbackChart/>
                <BookingTrendChart/>
                <PeakHoursChart/>
            </Box>
            
            </>

    );
};

export default BookingDashboard;