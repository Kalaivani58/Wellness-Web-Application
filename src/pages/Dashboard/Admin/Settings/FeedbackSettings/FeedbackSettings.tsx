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
    Dialog,
    CircularProgress,
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import CustomAlert from "../../../../../components/Alert/CustomAlert";
import "./FeedbackSettings.scss";
import AddServiceTypeModal from "../../AddServiceType/AddServiceTypeModal";
import FeedbackConsole from "./FeedbackConsole/FeedbackConsole";
import FeedbackBuilder from "./FeedbackBuilder/FeedbackBuilder";
import FeedbackThresholdCard from "./FeedbackThresholdCard/FeedbackThresholdCard";
import { apiGet, apiDelete, apiPut } from "../../../../../services/ApiServices";
import * as API from '../../../../../constants/api';
import dayjs, { Dayjs } from "dayjs";
import { Feedback } from '../FeedbackSettings/FeedbackCard/Feedbackcard'
import { useDebounce } from "use-debounce";
import FeedbackPreview from "./FeedbackPreview/FeedbackPreview";

interface ServiceSetting {
    id: number;
    name: string;
    isActive: boolean;
    employeeHandlers: string | null;
    serviceHandlers: string | null;
    sentimentHandlers: string | null;
    positiveThreshold: number | null;
    neutralThreshold: boolean;
    negativeThreshold: number | null;
}

const roleOptions = [
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' },
    { value: 'trainer', label: 'Trainer' },
];

const FeedbackSettings = ({ branchId }: { branchId: number }) => {
    const [settings, setSettings] = useState<ServiceSetting[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFeedbackId, setEditingFeedbackId] = useState<number | null>(null);
    const [feedbackData, setFeedbackData] = useState<Feedback[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewData, setPreviewData] = useState<any>(null);
    const [isPreviewLoading, setIsPreviewLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [createdDate, setCreatedDate] = useState<Dayjs | null>(null);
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
    const [filters, setFilters] = useState({
        serviceTypeId: '',
        createdDate: null,
        searchQuery: ''
    });
    const [debouncedSearch] = useDebounce(filters.searchQuery, 500);

    const fetchServiceSettings = () => {
        apiGet(API.get_service_types_api(branchId))
            .then(response => {
                if (response.status.code === 1000 && Array.isArray(response.data)) {
                    setSettings(response.data);
                } else {
                    showAlert('Failed to load service settings.', 'error');
                }
            })
            .catch(error => showAlert(error.message || 'An error occurred while fetching service settings.', 'error'));
    };

    const fetchFeedbacks = () => {
        setIsLoading(true);
        const params = new URLSearchParams({
            branchId: branchId.toString(),
        });
        if (debouncedSearch) {
            params.append('searchQuery', debouncedSearch);
        }
        if (createdDate) {
            params.append('createdOn', createdDate.format('YYYY-MM-DD'));
        }
        if (filters.serviceTypeId) {
            params.append('serviceTypeId', filters.serviceTypeId.toString());
        }
        apiGet(`${API.GET_FEEDBACK_FORMS_API}?${params.toString()}`)
            .then(response => {
                if (response.status.code === 1000) {
                    const data = Array.isArray(response.data) ? response.data : [];
                    const formattedData = data.map((item: any) => ({
                        id: item.id,
                        name: item.feedbackName || `Feedback #${item.id}`,
                        createdOn: dayjs(item.createdOn).tz("Asia/Kolkata").format('DD-MM-YY / h:mm A'),
                        schedule: item.schedule || 'Instant Trigger',
                        activePeriod: `${item.activePeriod.start ? dayjs.unix(item.activePeriod.start).format('DD-MM-YY') : 'N/A'} to ${item.activePeriod.end ? dayjs.unix(item.activePeriod.end).format('DD-MM-YY') : 'N/A'}`,
                        status: item.status ? 'Active' : 'Inactive',
                        audience: item.audience || 'N/A',
                        count: item.count || 0,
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
        apiGet(API.get_feedback_form_details_api(id, branchId))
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
        const originalData = [...feedbackData];
        setFeedbackData(prevData => prevData.filter(feedback => feedback.id !== id));

        apiDelete(API.delete_feedback_form_api(id, branchId))
            .then(response => {
                if (response.status.code === 1000) {
                    showAlert('Feedback form deleted successfully.', 'success');
                } else {
                    setFeedbackData(originalData);
                    showAlert(response.status.message || 'Failed to delete feedback form.', 'error');
                }
            })
            .catch(error => {
                setFeedbackData(originalData);
                showAlert(error.message || 'An error occurred while deleting the feedback form.', 'error');
            });
    };

    useEffect(() => {
        if (branchId) {
            fetchServiceSettings();
            fetchFeedbacks();
        }
    }, [branchId, debouncedSearch, filters.createdDate, filters.serviceTypeId]);
    const handleSettingUpdate = (id: number, field: keyof ServiceSetting, value: any) => {
        const updatedSettings = settings.map((item) =>
            item.id === id ? { ...item, [field]: value } : item
        );
        setSettings(updatedSettings);

        const itemToUpdate = updatedSettings.find(item => item.id === id);
        if (itemToUpdate) {
            const payload = {
                branchId: branchId,
                service_type_data: {
                    name: itemToUpdate.name,
                    employeeHandlers: itemToUpdate.employeeHandlers,
                    serviceHandlers: itemToUpdate.serviceHandlers,
                    sentimentHandlers: itemToUpdate.sentimentHandlers,
                    isActive: itemToUpdate.isActive
                }
            };

            apiPut(API.update_service_type_info_api(id), payload)
                .then(response => {
                    if (response.status.code !== 1000) {
                        showAlert(response.status.message || 'Failed to update setting.', 'error');
                        fetchServiceSettings();
                    } else {
                        showAlert('Setting updated successfully!', 'success');
                    }
                })
                .catch(() => {
                    showAlert('An error occurred while updating the setting.', 'error');
                    fetchServiceSettings();
                });
        }
    };

    const handleEdit = (id: number) => {
        setEditingFeedbackId(id);
        setTimeout(() => {
            builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };

    const handleEditComplete = () => {
        setEditingFeedbackId(null);
    };

    const handleThresholdUpdate = () => {
        fetchServiceSettings();
    };

    const handleAddService = (newService: { name: string }) => {
        showAlert("Adding new service types via the UI is not yet implemented.", "info");
    };

    const handleFilterChange = (newFilters: any) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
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
                                        checked={item.isActive}
                                        onChange={(e) => handleSettingUpdate(item.id, 'isActive', e.target.checked)}
                                        className="custom-switch"
                                    />
                                </Box>
                                <FormControl size="small" className="body-cell role-select">
                                    <Select value={item.serviceHandlers || ''} onChange={(e) => handleSettingUpdate(item.id, 'serviceHandlers', e.target.value)}>
                                        {roleOptions.map(option => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
                                    </Select>
                                </FormControl>
                                <FormControl size="small" className="body-cell role-select">
                                    <Select value={item.employeeHandlers || ''} onChange={(e) => handleSettingUpdate(item.id, 'employeeHandlers', e.target.value)}>
                                        {roleOptions.map(option => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
                                    </Select>
                                </FormControl>
                                <FormControl size="small" className="body-cell role-select">
                                    <Select value={item.sentimentHandlers || ''} onChange={(e) => handleSettingUpdate(item.id, 'sentimentHandlers', e.target.value)}>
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

            <FeedbackConsole
                onEdit={handleEdit}
                feedbackData={feedbackData}
                isLoading={isLoading}
                onDeleteConfirm={handleDeleteFeedback}
                onPreview={handleOpenPreview}
                branchId={branchId}
                onFilterChange={handleFilterChange}
            />

            <FeedbackBuilder
                ref={builderRef}
                feedbackId={editingFeedbackId}
                onEditComplete={handleEditComplete}
                branchId={branchId}
                onCreate={fetchFeedbacks}
            />
            <FeedbackThresholdCard branchId={branchId} showAlert={showAlert} serviceTypes={settings} onThresholdUpdate={handleThresholdUpdate} />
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