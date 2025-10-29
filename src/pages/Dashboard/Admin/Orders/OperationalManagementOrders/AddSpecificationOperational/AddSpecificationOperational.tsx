import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Link as MuiLink,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Modal,
  Fade,
  Backdrop,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import { ArrowBack, ArrowForward, Add, Close, Check } from '@mui/icons-material';
import './AddSpecificationOperational.scss';

const allItems = [
  { id: 1, name: 'Shaker Bottle', quantity: 100, specification: '---', warranty: 'yes' }, // Added warranty field
  { id: 2, name: 'T-Shirt', quantity: 100, specification: 'Size Matrix', warranty: 'no' }, // Added warranty field
  { id: 3, name: 'Protein Powder', quantity: 100, specification: 'Unit Matrix', warranty: 'yes' }, // Added warranty field
];

interface AddSpecificationOperationalProps {
  onBack: () => void;
  onNext: () => void;
  selectedIds: number[];
  selectedVendor: { name: string, address: string } | null;
}

const AddSpecificationOperational: React.FC<AddSpecificationOperationalProps> = ({ onBack, onNext, selectedIds, selectedVendor }) => {
  const itemsToDisplay = allItems.filter(item => selectedIds.includes(item.id));
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');

  const [specModalOpen, setSpecModalOpen] = useState(false);
  const [activeSpecificationType, setActiveSpecificationType] = useState('');
  const [activeSpecForModal, setActiveSpecForModal] = useState('');

  useEffect(() => {
    if (activeSpecForModal === 'Size Matrix') {
      setActiveSpecificationType('Size');
    } else if (activeSpecForModal === 'Unit Matrix') {
      setActiveSpecificationType('Unit');
    }
  }, [activeSpecForModal]);

  const handleOpenSpecModal = (specification: string) => {
    setActiveSpecForModal(specification);
    setSpecModalOpen(true);
  };

  const handleCloseSpecModal = () => {
    setSpecModalOpen(false);
    setActiveSpecForModal('');
  };
  
  const renderModalContent = () => {
    const quantityHeader = 'Quantity (100)';

    switch (activeSpecificationType) {
      case 'Size':
        return (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow className="oprspec-modal-table-header-row">
                  <TableCell align="center">Size</TableCell>
                  <TableCell align="center" className="oprdark-background-cell">{quantityHeader}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {['S', 'M', 'L', 'XL'].map(size => (
                  <TableRow key={size}>
                    <TableCell align="center">{size}</TableCell>
                    <TableCell align="center" className="oprdark-background-cell">
                      <TextField variant="standard" placeholder="Number" type="number" InputProps={{ disableUnderline: true }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );
      case 'Unit':
        return (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow className="oprspec-modal-table-header-row">
                  <TableCell align="center">Unit Type</TableCell>
                  <TableCell align="center" className="oprdark-background-cell">{quantityHeader}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                      <TextField variant="standard" defaultValue="500" type="number" sx={{ width: '60px' }} InputProps={{ disableUnderline: true }} />
                      <FormControl variant="outlined" size="small" className="oprunit-type-dropdown">
                        <Select value="g">
                          <MenuItem value="g">g</MenuItem>
                          <MenuItem value="kg">kg</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </TableCell>
                  <TableCell align="center" className="oprdark-background-cell">
                    <TextField variant="standard" placeholder="Number" type="number" InputProps={{ disableUnderline: true }} />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                      <TextField variant="standard" defaultValue="1" type="number" sx={{ width: '60px' }} InputProps={{ disableUnderline: true }} />
                      <FormControl variant="outlined" size="small" className="oprunit-type-dropdown">
                        <Select value="kg">
                          <MenuItem value="g">g</MenuItem>
                          <MenuItem value="kg">kg</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </TableCell>
                  <TableCell align="center" className="oprdark-background-cell">
                    <TextField variant="standard" placeholder="Number" type="number" InputProps={{ disableUnderline: true }} />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        );
      case 'Volume':
        return (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow className="oprspec-modal-table-header-row">
                  <TableCell align="center">Unit Type</TableCell>
                  <TableCell align="center" className="oprdark-background-cell">{quantityHeader}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                      <TextField variant="standard" defaultValue="500" type="number" sx={{ width: '60px' }} InputProps={{ disableUnderline: true }} />
                      <FormControl variant="outlined" size="small" className="oprunit-type-dropdown">
                        <Select value="ml">
                          <MenuItem value="ml">ml</MenuItem>
                          <MenuItem value="l">l</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </TableCell>
                  <TableCell align="center" className="oprdark-background-cell">
                    <TextField variant="standard" placeholder="Number" type="number" InputProps={{ disableUnderline: true }} />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                      <TextField variant="standard" defaultValue="1" type="number" sx={{ width: '60px' }} InputProps={{ disableUnderline: true }} />
                      <FormControl variant="outlined" size="small" className="oprunit-type-dropdown">
                        <Select value="l">
                          <MenuItem value="ml">ml</MenuItem>
                          <MenuItem value="l">l</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </TableCell>
                  <TableCell align="center" className="oprdark-background-cell">
                    <TextField variant="standard" placeholder="Number" type="number" InputProps={{ disableUnderline: true }} />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        );
      default:
        return null;
    }
  };

  return (
    <Box className="opradd-spec-screen-wrapper">
      <Paper className="opradd-spec-screen-main-card" elevation={2}>
        <Box className="opradd-spec-screen-top-section">
          <Box className="opradd-spec-screen-header">
            <MuiLink component="button" onClick={onBack} className="opradd-spec-screen-back-link">
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5" className="opradd-spec-screen-page-title">Add Specification</Typography>
          </Box>
          <Box className="opradd-spec-screen-date-display">
            <Typography variant="body1">Date : {currentDate}</Typography>
          </Box>
        </Box>
        <Box className="opradd-spec-screen-vendor-details">
          <Typography variant="body1" className="opradd-spec-screen-vendor-name">Vendor Name : {selectedVendor?.name || 'N/A'}</Typography>
          <Typography variant="body1" className="opradd-spec-screen-vendor-address">Address : {selectedVendor?.address || 'N/A'}</Typography>
        </Box>
        <Box className="opradd-spec-screen-table-section">
          <Paper elevation={0} className="opradd-spec-screen-inner-table-card">
            <TableContainer>
              <Table size="small" className="opradd-spec-screen-items-table">
                <TableHead>
                  <TableRow className="opradd-spec-screen-table-header-row">
                    <TableCell>S.No</TableCell>
                    <TableCell>Supplied Items</TableCell>
                    <TableCell align="center">Quantity</TableCell>
                    <TableCell align="center">Specification</TableCell>
                    <TableCell align="center">Warranty</TableCell>{/* New Header Cell */}
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemsToDisplay.map((item, index) => (
                    <TableRow key={item.id} className="opradd-spec-screen-table-body-row">
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="center">{item.quantity}</TableCell>
                      <TableCell align="center">{item.specification}</TableCell>
                      <TableCell align="center">{item.warranty}</TableCell>{/* New Data Cell */}
                      <TableCell align="center">
                        {item.specification !== '---' ? (
                          <Button 
                            variant="outlined" 
                            size="small" 
                            endIcon={<Add />}
                            sx={{textTransform: 'none', color: 'black', borderColor: 'black'}}
                            onClick={() => handleOpenSpecModal(item.specification)}
                          >
                            Add
                          </Button>
                        ) : ( '---' )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
        <Box className="opradd-spec-screen-footer-section">
          <Button variant="contained" className="opradd-spec-screen-proceed-btn" endIcon={<ArrowForward />} onClick={onNext}>
            Proceed to Verify
          </Button>
        </Box>
      </Paper>

      {/* Modal is now part of this component */}
      <Modal open={specModalOpen} onClose={handleCloseSpecModal} closeAfterTransition BackdropComponent={Backdrop} BackdropProps={{ timeout: 500 }} className="spec-modal-wrapper">
        <Fade in={specModalOpen}>
          <Box className="oprspec-modal-container">
            <Button onClick={handleCloseSpecModal} className="oprspec-modal-close-btn"><Close /></Button>
            <Box className="spec-modal-content">
              <Paper elevation={0} className="oprspec-modal-left-panel">
                <Typography variant="h6">Specification Type</Typography>
                <RadioGroup value={activeSpecificationType} onChange={(e) => setActiveSpecificationType(e.target.value)}>
                  <FormControlLabel value="Unit" control={<Radio />} label="Unit" />
                  <FormControlLabel value="Size" control={<Radio />} label="Size" />
                  <FormControlLabel value="Volume" control={<Radio />} label="Volume" />
                </RadioGroup>
              </Paper>
              <Paper elevation={0} className="oprspec-modal-right-panel">
                {renderModalContent()}
              </Paper>
            </Box>
            <Box className="oprspec-modal-footer">
              <Button variant="contained" endIcon={<Check />} onClick={handleCloseSpecModal}>Save</Button>
            </Box>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
};

export default AddSpecificationOperational;