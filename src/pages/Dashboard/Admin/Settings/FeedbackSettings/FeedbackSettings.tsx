import { useState, useRef, useEffect } from "react";
import {
    Box,
    Typography,
    Switch,
    Select,
    MenuItem,
    FormControl,
    Button,
    Paper,
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./FeedbackSettings.scss";
import AddServiceTypeModal from "../../AddServiceType/AddServiceTypeModal";
import FeedbackConsole from "./FeedbackConsole/FeedbackConsole";
import FeedbackBuilder from "./FeedbackBuilder/FeedbackBuilder";
import FeedbackThresholdCard from "./FeedbackThresholdCard/FeedbackThresholdCard";
import { apiGet, apiDelete } from "../../../../../services/ApiServices";
import * as API from '../../../../../constants/api';
import dayjs, { Dayjs } from "dayjs";
import { Feedback } from "./FeedbackConsole/FeedbackCard";
import { Dialog, CircularProgress } from "@mui/material";
import { useDebounce } from "use-debounce";
import FeedbackPreview from "./FeedbackConsole/FeedbackPreview";

interface ServiceSetting {
    id: number;
    name: string;
    enabled: boolean;
    service: string;
    employee: string;
    sentiment: string;
}

const initialServiceSettings: ServiceSetting[] = [
    { id: 1, name: "PT Session", enabled: true, service: "trainer", employee: "trainer", sentiment: "trainer" },
    { id: 2, name: "Classes", enabled: true, service: "trainer", employee: "trainer", sentiment: "trainer" },
    { id: 3, name: "Survey", enabled: true, service: "fom", employee: "fom", sentiment: "fom" },
    { id: 4, name: "Wallet", enabled: true, service: "center_manager", employee: "center_manager", sentiment: "center_manager" },
    { id: 5, name: "Campaign", enabled: true, service: "fom", employee: "fom", sentiment: "fom" },
    { id: 6, name: "Offers", enabled: true, service: "center_manager", employee: "center_manager", sentiment: "center_manager" },
    { id: 7, name: "Event", enabled: true, service: "center_manager", employee: "center_manager", sentiment: "center_manager" },
];

const roleOptions = [
    { value: "trainer", label: "Trainer" },
    { value: "fom", label: "FOM" },
    { value: "center_manager", label: "Center Manager" },
];

const FeedbackSettings = ({ branchId }: { branchId: number }) => {
    const [settings, setSettings] = useState<ServiceSetting[]>(initialServiceSettings);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFeedbackId, setEditingFeedbackId] = useState<number | null>(null);
    const [feedbackData, setFeedbackData] = useState<Feedback[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewData, setPreviewData] = useState<any>(null);
    const [isPreviewLoading, setIsPreviewLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [createdDate, setCreatedDate] = useState<Dayjs | null>(null);
    const [debouncedSearch] = useDebounce(searchQuery, 500);
    const builderRef = useRef<HTMLDivElement>(null);
    const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"error" | "info" | "success" | "warning">("error");

    const showAlert = (
        message: string,
        severity: "error" | "info" | "success" | "warning"
    ) => {
        setIsAlertVisible(true);
        setAlertMessage(message);
        setAlertSeverity(severity);
    };

    const fetchFeedbacks = () => {
        setIsLoading(true);
        const params = new URLSearchParams();
        params.append('branchId', branchId.toString());
        if (debouncedSearch) {
            params.append('searchQuery', debouncedSearch);
        }
        if (createdDate) {
            params.append('createdOn', createdDate.format('YYYY-MM-DD'));
        }
        apiGet(`${API.GET_FEEDBACK_FORMS_API}?branchId=${branchId}`)
            .then(response => {
                if (response.status.code === 1000 && response.data) {
                    const formattedData = response.data.map((item: any) => ({
                        id: item.id,
                        name: item.feedbackName || `Feedback #${item.id}`,
                        createdOn: dayjs(item.createdOn).format('DD-MM-YY / h:mm A'),
                        schedule: item.schedule || 'Instant Trigger',
                        activePeriod: `${item.activePeriod.start ? dayjs(item.activePeriod.start).format('DD-MM-YY') : 'N/A'} to ${item.activePeriod.end ? dayjs(item.activePeriod.end).format('DD-MM-YY') : 'N/A'}`,
                        status: item.status ? 'Active' : 'Inactive',
                        audience: item.audience || 'N/A',
                        count: item.count || 0, // Assuming count might be missing
                    }));
                    setFeedbackData(formattedData);
                } else {
                    showAlert(response.status.message || 'Failed to fetch feedback forms.', 'error');
                }
            })
            .catch(error => {
                showAlert(error.message || 'An error occurred while fetching feedback.', 'error');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    const handleOpenPreview = (id: number) => {
        setIsPreviewOpen(true);
        setIsPreviewLoading(true);
        apiGet(API.get_feedback_form_details_api(id))
            .then(response => {
                if (response.status.code === 1000 && response.data) {
                    setPreviewData(response.data);
                } else {
                    showAlert(response.status.message || 'Failed to fetch feedback details.', 'error');
                    setIsPreviewOpen(false);
                }
            })
            .catch(error => {
                showAlert(error.message || 'An error occurred while fetching details.', 'error');
                setIsPreviewOpen(false);
            })
            .finally(() => {
                setIsPreviewLoading(false);
            });
    };

    const handleClosePreview = () => {
        setIsPreviewOpen(false);
        setPreviewData(null);
    };
    const handleDeleteFeedback = (id: number) => {
        apiDelete(API.delete_feedback_form_api(id))
            .then(response => {
                if (response.status.code === 1000) {
                    showAlert('Feedback form deleted successfully.', 'success');
                    fetchFeedbacks(); // Refresh the list
                } else {
                    showAlert(response.status.message || 'Failed to delete feedback form.', 'error');
                }
            })
            .catch(error => {
                showAlert(error.message || 'An error occurred while deleting the feedback form.', 'error');
            });
    };

    useEffect(() => {
        fetchFeedbacks();
    }, [branchId]);

    const handleEdit = (id: number) => {
        setEditingFeedbackId(id);
        setTimeout(() => {
            builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };

    const handleEditComplete = () => {
        setEditingFeedbackId(null);
    };

    const handleSwitchChange = (id: number) => {
        setSettings(
            settings.map((item) =>
                item.id === id ? { ...item, enabled: !item.enabled } : item
            )
        );
    };

    const handleSelectChange = (id: number, field: keyof ServiceSetting, value: string) => {
        setSettings(
            settings.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        );
    };
    const handleAddService = (newService: { name: string }) => {
        const newSetting: ServiceSetting = {
            id: settings.length + 1,
            name: newService.name,
            enabled: true,
            service: 'center_manager',
            employee: 'center_manager',
            sentiment: 'center_manager',
        };
        setSettings([...settings, newSetting]);
    };

    return (
        <>
            <CustomAlert
                message={alertMessage}
                severity={alertSeverity}
                isVisible={isAlertVisible}
                onClose={() => setIsAlertVisible(false)}
            />
            <Paper className="feedback-settings-container" elevation={10}>
                <AddServiceTypeModal
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onAdd={handleAddService}
                />
                <Box className="table-wrapper">
                    <Box className="table-header">
                        <Typography className="header-cell service-type">Service Type</Typography>
                        <Typography className="header-cell on-off">Action Status</Typography>
                        <Button variant="contained" className="header-button" disabled>Service</Button>
                        <Button variant="contained" className="header-button" disabled>Employee</Button>
                        <Button variant="contained" className="header-button" disabled>Sentiment</Button>
                    </Box>
                    <Box className="table-body">
                        {settings.map((item) => (
                            <Box key={item.id} className="table-row">
                                <Typography className="body-cell service-type">{item.name}</Typography>
                                <Box className="body-cell on-off">
                                    <Switch
                                        checked={item.enabled}
                                        onChange={() => handleSwitchChange(item.id)}
                                        sx={{
                                            "& .MuiSwitch-switchBase.Mui-checked": {
                                                color: "#2ead84",
                                            },
                                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                                backgroundColor: "#2ead84",
                                            },
                                        }}
                                    />
                                </Box>
                                <FormControl size="small" className="body-cell role-select">
                                    <Select value={item.service} onChange={(e) => handleSelectChange(item.id, 'service', e.target.value)}>
                                        {roleOptions.map(option => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
                                    </Select>
                                </FormControl>
                                <FormControl size="small" className="body-cell role-select">
                                    <Select value={item.employee} onChange={(e) => handleSelectChange(item.id, 'employee', e.target.value)}>
                                        {roleOptions.map(option => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
                                    </Select>
                                </FormControl>
                                <FormControl size="small" className="body-cell role-select">
                                    <Select value={item.sentiment} onChange={(e) => handleSelectChange(item.id, 'sentiment', e.target.value)}>
                                        {roleOptions.map(option => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                        ))}
                    </Box>
                </Box>

                <Box className="table-footer">
                    <Button variant="contained" endIcon={<AddIcon />} onClick={() => setIsModalOpen(true)}>
                        Add
                    </Button>
                </Box>
            </Paper>

            <FeedbackConsole onEdit={handleEdit} feedbackData={feedbackData} isLoading={isLoading} onDeleteConfirm={handleDeleteFeedback} onPreview={handleOpenPreview} />

            <FeedbackBuilder
                ref={builderRef}
                feedbackId={editingFeedbackId}
                onEditComplete={handleEditComplete}
                branchId={branchId}
                onCreate={fetchFeedbacks}
            />
            <FeedbackThresholdCard />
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
                {isPreviewLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', width: '400px' }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    previewData && <FeedbackPreview feedback={previewData} onClose={handleClosePreview} />
                )}
            </Dialog>
        </>
    );
};

export default FeedbackSettings;