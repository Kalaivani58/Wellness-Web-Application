import React, { useState } from "react";
import {
    Box,
    Typography,
    Switch,
    Select,
    MenuItem,
    FormControl,
    Button,
    Paper,
    SelectChangeEvent
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import "./FeedbackSettings.scss";
import AddServiceTypeModal from "../../AddServiceType/AddServiceTypeModal";
import FeedbackConsole from "./FeedbackConsole/FeedbackConsole";
import FeedbackBuilder from "./FeedbackBuilder/FeedbackBuilder";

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
    const [isBuilderVisible, setIsBuilderVisible] = useState(false);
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
            id: settings.length + 1, // Simple ID generation for mock data
            name: newService.name,
            enabled: true,
            service: 'center_manager', // Default value
            employee: 'center_manager', // Default value
            sentiment: 'center_manager', // Default value
        };
        setSettings([...settings, newSetting]);
    };

    return (
        <>
            <Paper className="feedback-settings-container" elevation={0}>
                <AddServiceTypeModal
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onAdd={handleAddService}
                />
                <Box className="table-wrapper">
                    {/* HEADER */}
                    <Box className="table-header">
                        <Typography className="header-cell service-type">Service Type</Typography>
                        <Typography className="header-cell on-off">Action Status</Typography>
                        <Button variant="contained" className="header-button" disabled>Service</Button>
                        <Button variant="contained" className="header-button" disabled>Employee</Button>
                        <Button variant="contained" className="header-button" disabled>Sentiment</Button>
                    </Box>

                    {/* BODY */}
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

                {/* FOOTER */}
                <Box className="table-footer">
                    <Button variant="contained" endIcon={<AddIcon />} onClick={() => setIsModalOpen(true)}>
                        Add
                    </Button>
                </Box>
            </Paper>

            <FeedbackConsole onBuildClick={() => setIsBuilderVisible(true)} />

            {isBuilderVisible && <FeedbackBuilder />}
        </>
    );
};

export default FeedbackSettings;