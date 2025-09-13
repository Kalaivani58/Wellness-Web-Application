import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  Box,
  Modal,
  Fade,
  Backdrop,
  CardContent,
  TextField,
  Select,
  MenuItem,
  InputAdornment,
  FormControl,
  SelectChangeEvent,
  Popover,
} from '@mui/material';
import { Edit, Delete, Send as SendIcon, TextFormat } from '@mui/icons-material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Dayjs } from "dayjs";
import searchGif from "../../../../../../assets/media/gif/search.gif";

import CustomAlert from "../../../../../../components/Alert/CustomAlert"; 
import './ClassManagementConsole.scss';


interface ClassItem {
  id: number;
  name: string;
  description: string;
  maxCapacity: number;
  duration: string;
  mode: 'Online' | 'Offline';
  price: number | null;
  image: string | File;
  eligibility: string;
}


const initialClassData: ClassItem[] = [
  { id: 1, name: 'Yoga', description: 'A gentle yoga class to start the day', maxCapacity: 25, duration: '60 minutes', mode: 'Offline', price: null, image: 'https://i.imgur.com/O4q2s8s.jpeg', eligibility: 'All Members' },
  { id: 2, name: 'HIIT Express', description: 'Quick 30-min high-intensity session', maxCapacity: 50, duration: '30 minutes', mode: 'Online', price: 250, image: 'https://i.imgur.com/5zP1N9M.jpeg', eligibility: 'All Members' },
];


const AddEditClassModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (item: ClassItem) => void;
  itemToEdit: ClassItem | null;
}> = ({ open, onClose, onSave, itemToEdit }) => {
  const initialFormState: ClassItem = {
    id: 0, name: '', description: '', maxCapacity: 0, duration: '', mode: 'Online', price: 0, image: '', eligibility: 'All Members'
  };

  const [formData, setFormData] = useState<ClassItem>(initialFormState);
  const [fileName, setFileName] = useState<string>("");
  const [descPopoverAnchor, setDescPopoverAnchor] = useState<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (itemToEdit) {
      setFormData(itemToEdit);
      if (itemToEdit.image && typeof itemToEdit.image === "string") {
        setFileName(itemToEdit.image.split("/").pop() || "image");
      } else if (itemToEdit.image instanceof File) {
        setFileName(itemToEdit.image.name);
      }
    } else {
      setFormData(initialFormState);
      setFileName("");
    }
  }, [itemToEdit, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setFormData((prev) => ({ ...prev, image: file }));
    }
  };

  const handleOpenDescEditor = (event: React.MouseEvent<HTMLButtonElement>) => {
    setDescPopoverAnchor(event.currentTarget);
  };

  const handleCloseDescEditor = () => {
    setDescPopoverAnchor(null);
  };
  
  const handleSave = () => { onSave(formData); };

  const isEditMode = itemToEdit !== null;
  const isDescEditorOpen = Boolean(descPopoverAnchor);

  return (
    <Modal open={open} onClose={onClose} closeAfterTransition slots={{ backdrop: Backdrop }} slotProps={{ backdrop: { timeout: 500 } }}>
      <Fade in={open}>
        <Box className="class-edit-modal-container">
          <Card className="class-edit-modal-card">
            <Box className="class-edit-modal-header">
              <Typography variant="h6" className="class-edit-modal-title">
                {isEditMode ? "Edit Class" : "Add Class"}
              </Typography>
              <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
            </Box>
            <CardContent>
              <Card className="class-edit-inner-card">
                <CardContent>
                  <Box className="class-fields-table-container">
                    <Table className="class-fields-table">
                      <TableHead>
                        <TableRow>
                          <TableCell>Class Name</TableCell>
                          <TableCell>Description</TableCell>
                          <TableCell>Max Capacity</TableCell>
                          <TableCell>Duration</TableCell>
                          <TableCell>Mode</TableCell>
                          <TableCell>Price (₹)</TableCell>
                          <TableCell>Image/Video</TableCell>
                          <TableCell>Eligibility</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell><TextField size="small" name="name" value={formData.name} onChange={handleChange} /></TableCell>
                          <TableCell>
                            <Box className="description-cell-content">
                                <TextField size="small" name="description" value={formData.description} onChange={handleChange} />
                                <IconButton size="small" onClick={handleOpenDescEditor} className="format-icon-button"><TextFormat fontSize="small"/></IconButton>
                            </Box>
                          </TableCell>
                          <TableCell><TextField size="small" name="maxCapacity" type="number" value={formData.maxCapacity} onChange={handleChange} /></TableCell>
                          <TableCell><TextField size="small" name="duration" value={formData.duration} onChange={handleChange} /></TableCell>
                          <TableCell>
                            <Select size="small" name="mode" value={formData.mode} onChange={handleChange}>
                              <MenuItem value="Online">Online</MenuItem>
                              <MenuItem value="Offline">Offline</MenuItem>
                            </Select>
                          </TableCell>
                          <TableCell><TextField size="small" name="price" type="number" value={formData.price || ''} onChange={handleChange} /></TableCell>
                          <TableCell>
                            <Button variant="outlined" component="label" size="small">Choose
                              <input type="file" hidden onChange={handleFileChange} accept="image/*,video/*" />
                            </Button>
                            {fileName && <Typography variant="body2" sx={{ mt: 1, fontSize: '0.75rem' }}>{fileName}</Typography>}
                          </TableCell>
                          <TableCell>
                            <Select size="small" name="eligibility" value={formData.eligibility} onChange={handleChange}>
                              <MenuItem value="All Members">All Members</MenuItem>
                              <MenuItem value="Premium Members Only">Premium Members Only</MenuItem>
                            </Select>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </Box>
                </CardContent>
                <Box className="class-edit-modal-footer">
                  <Button variant="outlined" onClick={onClose} className="cancel-btn-alt">Cancel</Button>
                  <Button variant="contained" endIcon={<SendIcon />} className="save-btn-alt" onClick={handleSave}>
                    {isEditMode ? "Update" : "Save"}
                  </Button>
                </Box>
              </Card>
            </CardContent>
          </Card>
          
          <Popover open={isDescEditorOpen} anchorEl={descPopoverAnchor} onClose={handleCloseDescEditor}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          >
            <Box className="description-popover-content">
              <TextField multiline rows={6} name="description" value={formData.description} onChange={handleChange} variant="outlined" fullWidth />
              <Button onClick={handleCloseDescEditor} size="small" sx={{ mt: 1 }}>Done</Button>
            </Box>
          </Popover>

        </Box>
      </Fade>
    </Modal>
  );
};



const DeleteConfirmationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ open, onClose, onConfirm }) => (
  <Modal
    open={open}
    onClose={onClose}
    closeAfterTransition
    slots={{ backdrop: Backdrop }}
    slotProps={{ backdrop: { timeout: 500 } }}
  >
    <Fade in={open}>
      <Box className="modal-container-del-pro-inv">
        <Card className="modal-card-del-pro-inv">
          <Box className="modal-header-del-pro-inv">
            <Typography variant="h6" className="modal-title-del-pro-inv">
              Confirm Deletion
            </Typography>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <CardContent>
            <Typography>
              Are you sure you want to delete this class?
            </Typography>
          </CardContent>
          <Box className="modal-footer-del-pro-inv">
            <Button variant="outlined" onClick={onClose} className="cancel-btn">
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              className="save-btn"
              onClick={onConfirm}
            >
              Delete
            </Button>
          </Box>
        </Card>
      </Box>
    </Fade>
  </Modal>
);

const ClassManagementConsole: React.FC = () => {
  const [classes, setClasses] = useState<ClassItem[]>(initialClassData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [classIdToDelete, setClassIdToDelete] = useState<number | null>(null);
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>("success");

  const showAlert = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleOpenModal = (item: ClassItem | null = null) => {
    setEditingClass(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => { setIsModalOpen(false); setEditingClass(null); };

  const handleSaveClass = (itemToSave: ClassItem) => {
    if (editingClass) {
      setClasses(classes.map(c => c.id === editingClass.id ? itemToSave : c));
      showAlert('Class updated successfully!', 'success');
    } else {
      setClasses([...classes, { ...itemToSave, id: Date.now() }]);
      showAlert('Class added successfully!', 'success');
    }
    handleCloseModal();
  };

  const handleDeleteClass = (id: number) => {
    setClassIdToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (classIdToDelete !== null) {
      setClasses(classes.filter(c => c.id !== classIdToDelete));
      showAlert('Class deleted successfully!', 'success');
      setDeleteModalOpen(false);
      setClassIdToDelete(null);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert message={alertMessage} severity={alertSeverity} isVisible={isAlertVisible} onClose={() => setIsAlertVisible(false)} />
      <Card className="class-management-card">
        <Typography variant="h6" component="h2" className="console-title">Class Management Console</Typography>
        
        <Box className="console-filters">
            <TextField className="console" variant="outlined" size="small" placeholder="Search..." InputProps={{ startAdornment: <InputAdornment position="start"><img src={searchGif} alt="Search" style={{ width: 20, height: 20 }} /></InputAdornment> }} />
            <Box className="right-filters">
                <DatePicker
                  label="Select Date"
                  value={dateFilter}
                  onChange={(newDate) => setDateFilter(newDate)}
                  renderInput={(params) => <TextField {...params} size="small" />}
                />
                <Select size="small" defaultValue="all" variant="outlined">
                    <MenuItem value="all">Mode</MenuItem>
                    <MenuItem value="Online">Online</MenuItem>
                    <MenuItem value="Offline">Offline</MenuItem>
                </Select>
            </Box>
        </Box>

        <TableContainer component={Paper} className="console-table-container">
          <Table>
            <TableHead><TableRow className="console-table-header">
              <TableCell>Class Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Max Capacity</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Mode</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Image/Video</TableCell>
              <TableCell>Action</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {classes.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell>{row.maxCapacity}</TableCell>
                  <TableCell>{row.duration}</TableCell>
                  <TableCell>{row.mode}</TableCell>
                  <TableCell>{row.price ? `₹${row.price}` : '---'}</TableCell>
                  <TableCell><img src={typeof row.image === 'string' ? row.image : URL.createObjectURL(row.image)} alt={row.name} className="class-table-image" /></TableCell>
                  <TableCell>
                    <IconButton size="small" onClick={() => handleOpenModal(row)}><Edit fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={() => handleDeleteClass(row.id)}><Delete fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
      
      <AddEditClassModal open={isModalOpen} onClose={handleCloseModal} onSave={handleSaveClass} itemToEdit={editingClass} />
      <DeleteConfirmationModal open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={confirmDelete} />
    </LocalizationProvider>
  );
};

export default ClassManagementConsole;