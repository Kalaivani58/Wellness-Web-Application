import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  Typography,
  Select,
  MenuItem,
  TextField,
  Button,
  Box,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Popover,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import SendIcon from '@mui/icons-material/Send';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import CheckIcon from '@mui/icons-material/Check';
import './ReminderBuilder.scss';

const audienceOptionsMap: { [key: string]: string[] } = {
  'Membership Renewal': ['Expiry Date', 'Start Date', 'Renewal Date'],
  'PT Session': ['Session Date', 'Renewal Expire Date'],
  Classes: ['Booking Date', 'Start Date'],
  Feedback: ['Request Date', 'Deadline'],
  Survey: ['Public Data', 'Expire Date'],
  Inventory: ['Maintenance Due Date', 'Audit/Inspection Date'],
  Audit: ['Scheduled Audit Date', 'Audit Due Date'],
  'Task Management': ['Task Due Date', 'SLA Expiry Date'],
  'Engagement Session': ['Session Start Date', 'Event Registration Deadline'],
  Offers: ['Expiry Alerts'],
};

const serviceTypes = Object.keys(audienceOptionsMap);
const reminderTypes = ['Informational', 'Action-Oriented', 'Escalation'];

const ReminderConfigRow = ({
  config,
  index,
  onConfigChange,
}: {
  config: { time: string; value: number; unit: string };
  index: number;
  onConfigChange: (index: number, field: string, value: any) => void;
}) => (
  <Box className="reminder-config-row-rem-builder">
    <Typography className="config-row-item-rem-builde before-after-text">
      {config.time}
    </Typography>
    <TextField
      variant="outlined"
      size="small"
      type="number"
      value={config.value}
      onChange={(e) =>
        onConfigChange(index, 'value', parseInt(e.target.value, 10) || 0)
      }
      className="config-row-item-rem-builde"
    />
    <FormControl variant="outlined" size="small" className="config-row-item-rem-builde">
      <Select
        value={config.unit}
        onChange={(e) => onConfigChange(index, 'unit', e.target.value)}
      >
        <MenuItem value="Day">Day</MenuItem>
        <MenuItem value="Days">Days</MenuItem>
        <MenuItem value="Months">Months</MenuItem>
      </Select>
    </FormControl>
  </Box>
);

const ReminderBuilder = () => {
  const [selectedService, setSelectedService] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [audienceOptions, setAudienceOptions] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const [configurations, setConfigurations] = useState([
    { time: 'Before', value: 2, unit: 'Months' },
    { time: 'Before', value: 7, unit: 'Days' },
    { time: 'After', value: 1, unit: 'Day' },
  ]);

  const [reminders, setReminders] = useState([
    {
      name: 'Membership Renewal',
      type: 'Action-Oriented',
      description: 'This reminder notifies members 7...',
    },
  ]);

 
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editedReminder, setEditedReminder] = useState<{ name: string; type: string; description: string } | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    setAudienceOptions(audienceOptionsMap[selectedService] || []);
    setTargetAudience('');
  }, [selectedService]);

  useEffect(() => {
    if (editingIndex !== null && editInputRef.current) {
      setTimeout(() => {
        if (editInputRef.current) {
          editInputRef.current.focus();
          const len = editInputRef.current.value.length;
          editInputRef.current.setSelectionRange(len, len);
        }
      }, 0);
    }
  }, [editingIndex]);

  const handleConfigClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleConfigClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'config-popover' : undefined;

  const handleConfigurationChange = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const newConfigurations = [...configurations];
    const configToUpdate = { ...newConfigurations[index], [field]: value };
    newConfigurations[index] = configToUpdate;
    setConfigurations(newConfigurations);
  };


  const handleEditClick = (index: number) => {
    setEditingIndex(index);
    setEditedReminder({ ...reminders[index] });
  };

  const handleSaveClick = () => {
    if (editingIndex !== null && editedReminder) {
      const updatedReminders = [...reminders];
      updatedReminders[editingIndex] = editedReminder;
      setReminders(updatedReminders);
      setEditingIndex(null);
      setEditedReminder(null);
    }
  };


  const handleEditChange = (field: string, value: string) => {
    setEditedReminder(prev => prev ? { ...prev, [field]: value } : null);
  };


  return (
      <Card className="reminder-builder-container-rem-builde">
        <Typography variant="h6" className="builder-title-rem-builde">
          Reminder Configuration Builder
        </Typography>

        <Box className="config-grid-rem-builde">
          <Box className="config-inputs-rem-builde">
            <FormControl fullWidth>
              <Select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                displayEmpty
                className="custom-select-rem-builde"
              >
                <MenuItem value="" disabled>Select Service</MenuItem>
                {serviceTypes.map((service) => (
                  <MenuItem key={service} value={service}>{service}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <Select displayEmpty className="custom-select-rem-builde" defaultValue="">
                 <MenuItem value="" disabled>Reminder Type</MenuItem>
                {reminderTypes.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth disabled={!selectedService}>
              <Select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                displayEmpty
                className="custom-select-rem-builde"
              >
                <MenuItem value="" disabled>Target Audience</MenuItem>
                {audienceOptions.map((option) => (
                  <MenuItem key={option} value={option}>{option}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box>
              <Button
                aria-describedby={id}
                variant="contained"
                onClick={handleConfigClick}
                className="config-dropdown-trigger-rem-builde"
                endIcon={<ArrowDropDownIcon />}
                fullWidth
              >
                Reminder Configuration
              </Button>
              <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleConfigClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                PaperProps={{ className: 'config-popover-paper-rem-builde' }}
              >
                <Box className="config-popover-content-rem-builde">
                  {configurations.map((config, index) => (
                    <ReminderConfigRow
                      key={index}
                      index={index}
                      config={config}
                      onConfigChange={handleConfigurationChange}
                    />
                  ))}
                </Box>
              </Popover>
            </Box>
          </Box>

          <Box className="config-description-rem-builde">
            <TextField
              placeholder="Reminder Description"
              multiline
              rows={5}
              fullWidth
              className="description-field-rem-builde"
            />
            <Box className="generate-button-container-rem-builde">
              <Button
                variant="contained"
                className="generate-btn-rem-builde"
                startIcon={<AutoAwesomeIcon />}
              >
                Generate
              </Button>
            </Box>
          </Box>
        </Box>

        <TableContainer className="reminders-table-container-rem-builde">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Reminder Name</TableCell>
                <TableCell>Reminder Type</TableCell>
                <TableCell>Reminder Description</TableCell>
                <TableCell>Edit / Recreate</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reminders.map((row, index) => (
                <TableRow
                  key={index}
                  className={editingIndex === index ? 'editing-row-rem-builde' : ''}
                >
                  <TableCell>
                    {editingIndex === index ? (
                      <TextField
                        inputRef={editInputRef}
                        size="small"
                        variant="outlined"
                        value={editedReminder?.name}
                        onChange={(e) => handleEditChange('name', e.target.value)}
                        fullWidth
                      />
                    ) : (
                      row.name
                    )}
                  </TableCell>
                  <TableCell>
                    {editingIndex === index ? (
                      <TextField
                        size="small"
                        variant="outlined"
                        value={editedReminder?.type}
                        onChange={(e) => handleEditChange('type', e.target.value)}
                         fullWidth
                      />
                    ) : (
                      row.type
                    )}
                  </TableCell>
                  <TableCell>
                    {editingIndex === index ? (
                      <TextField
                        size="small"
                        variant="outlined"
                        value={editedReminder?.description}
                        onChange={(e) => handleEditChange('description', e.target.value)}
                         fullWidth
                      />
                    ) : (
                      row.description
                    )}
                  </TableCell>
                  <TableCell>
                    {editingIndex === index ? (
                      <IconButton size="small" onClick={handleSaveClick}>
                        <CheckIcon />
                      </IconButton>
                    ) : (
                      <IconButton size="small" onClick={() => handleEditClick(index)}>
                        <EditIcon />
                      </IconButton>
                    )}
                    <IconButton size="small"><RefreshIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box className="footer-actions-rem-builde">
          <Button variant="contained" className="send-btn-rem-builde" endIcon={<SendIcon />}>
            Send
          </Button>
        </Box>
      </Card>
  );
};

export default ReminderBuilder;