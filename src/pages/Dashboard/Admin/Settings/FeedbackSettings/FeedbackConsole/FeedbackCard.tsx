import React, { useState } from 'react';
import { Box, Typography, Button, IconButton, Paper, Dialog } from '@mui/material';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import FeedbackPreview from './FeedbackPreview';
import './FeedbackCard.scss';

export interface Feedback {
    id: number;
    name: string;
    createdOn: string;
    schedule: string;
    activePeriod: string;
    status: string;
    audience: string;
    count: number;
}

interface FeedbackCardProps {
    feedback: Feedback;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
}

const FeedbackCard: React.FC<FeedbackCardProps> = ({ feedback, onEdit, onDelete }) => {
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    const handleOpenPreview = () => setIsPreviewOpen(true);
    const handleClosePreview = () => setIsPreviewOpen(false);
    const details = [
        { label: 'Created On', value: feedback.createdOn },
        { label: 'Schedule', value: feedback.schedule },
        { label: 'Active Period', value: feedback.activePeriod },
        { label: 'Status', value: feedback.status },
        { label: 'Audience', value: feedback.audience },
        { label: 'Count', value: feedback.count },
    ];

    return (
        <>
            <Paper className="feedback-card">
                <Typography variant="h6" className="card-title">{feedback.name}</Typography>
                <Box className="card-details">
                    {details.map(detail => (
                        <Typography key={detail.label} className="detail-item">
                            <span className="detail-label">{detail.label}</span>
                            <span className="detail-separator">:</span>
                            <span className="detail-value">{detail.value}</span>
                        </Typography>
                    ))}
                </Box>
                <Box className="card-actions">
                    <Box className="action-group-left">
                        <Button variant="contained" startIcon={<Edit />} className="edit-btn" onClick={() => onEdit(feedback.id)}>
                            Edit
                        </Button>
                        <Button variant="outlined" startIcon={<Delete />} className="delete-btn" onClick={() => onDelete(feedback.id)}>
                            Delete
                        </Button>
                        <Button variant="outlined" startIcon={<Visibility />} className="preview-btn"  onClick={handleOpenPreview}>
                            Preview feedback
                        </Button>
                    </Box>
                </Box>
            </Paper>
            <Dialog
                open={isPreviewOpen}
                onClose={handleClosePreview}
                PaperProps={{
                    sx: {
                        borderRadius: "12px",
                        maxWidth: '900px',
                    },
                }}
            >
                <FeedbackPreview feedback={feedback} onClose={handleClosePreview} />
            </Dialog>
        </>
    );
};

export default FeedbackCard;