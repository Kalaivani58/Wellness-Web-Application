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
  TextField,
} from '@mui/material';
import {
  ArrowBack,
  Add,
  Close,
  Check,
  Edit,
  Link,
} from '@mui/icons-material';
import './AddSpecificationOperational.scss';

interface Item {
  id: number;
  name: string;
  basePrice: number;
  finalPrice: number;
  quantity: number;
  specification: string;
  suppliedImage: string;
  warranty: 'yes' | 'no';
  specType: string;
}

interface AddSpecificationOperationalProps {
  onBack: () => void;
  onSpecsSaved: (updatedItems: Item[]) => void;
  initialItems: Item[];
  selectedVendor: { name: string; address: string } | null;
}

const AddSpecificationOperational: React.FC<AddSpecificationOperationalProps> = ({
  onBack,
  onSpecsSaved,
  initialItems,
  selectedVendor,
}) => {
  const [items, setItems] = useState<Item[]>(initialItems);

  const currentDate = new Date()
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
    .replace(/\//g, '-');

  const [specModalOpen, setSpecModalOpen] = useState(false);
  const [activeSpecificationType, setActiveSpecificationType] = useState('');
  const [activeSpecForModal, setActiveSpecForModal] = useState('');
  const [activeItemId, setActiveItemId] = useState<number | null>(null);
  const [modalInputValues, setModalInputValues] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (activeSpecForModal === 'Size') {
      setActiveSpecificationType('Size');
    } else if (activeSpecForModal === 'Unit') {
      setActiveSpecificationType('Unit');
    } else if (activeSpecForModal === 'Volume') {
      setActiveSpecificationType('Volume');
    } else {
      setActiveSpecificationType('Unit');
    }
  }, [activeSpecForModal]);

  useEffect(() => {
    if (!specModalOpen || !activeItemId || !activeSpecificationType) {
      setModalInputValues({});
      return;
    }

    const currentItem = items.find((item) => item.id === activeItemId);
    if (!currentItem) return;

    const specKeys: Record<string, string[]> = {
      Size: ['S', 'M', 'L', 'XL'],
      Unit: ['500g', '1kg'],
      Volume: ['500ml', '1L'],
    };

    const keys = specKeys[activeSpecificationType] || [];
    let newInitialValues: Record<string, string> = {};
    keys.forEach((key) => (newInitialValues[key] = ''));

    if (currentItem.specification !== '---') {
      const matrixMatch = currentItem.specification.match(/\((.*?)\)/);
      if (matrixMatch && matrixMatch[1]) {
        const pairs = matrixMatch[1].split(', ');
        pairs.forEach((pair) => {
          const [type, quantity] = pair.split('-');
          if (type && quantity && keys.includes(type)) {
            newInitialValues[type] = quantity;
          }
        });
      }
    }
    setModalInputValues(newInitialValues);
  }, [specModalOpen, activeItemId, items, activeSpecificationType]);

  const handleOpenSpecModal = (specType: string, itemId: number) => {
    setActiveSpecForModal(specType);
    setActiveItemId(itemId);
    setSpecModalOpen(true);
  };

  const handleCloseSpecModal = () => {
    setSpecModalOpen(false);
    setActiveSpecForModal('');
    setActiveItemId(null);
  };

  const handleModalInputChange = (type: string, value: string) => {
    setModalInputValues((prev) => ({
      ...prev,
      [type]: value,
    }));
  };

  const handleSaveSpec = () => {
    if (!activeItemId || !activeSpecificationType) return;

    const entries = Object.entries(modalInputValues).filter(
      ([, quantity]) => quantity && parseFloat(quantity) > 0
    );

    let newSpecification = '---';
    let newQuantity = 0;

    if (entries.length > 0) {
      const matrixString = entries
        .map(([type, quantity]) => `${type}-${quantity}`)
        .join(', ');

      const total = entries.reduce(
        (acc, [, quantity]) => acc + (parseFloat(quantity) || 0),
        0
      );

      newSpecification = `${activeSpecificationType} Matrix (${matrixString})`;
      newQuantity = total;
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === activeItemId
          ? {
              ...item,
              specification: newSpecification,
              quantity: newQuantity,
            }
          : item
      )
    );

    handleCloseSpecModal();
  };

  const renderModalContent = () => {
    const quantityHeader = 'Quantity';

    switch (activeSpecificationType) {
      case 'Size':
        return (
          <TableContainer>
            <Table size="small" aria-label="size specification table">
              <TableHead>
                <TableRow className="spec-modal-table-header-row">
                  <TableCell align="center">Type</TableCell>
                  <TableCell align="center">{quantityHeader}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {['S', 'M', 'L', 'XL'].map((size) => (
                  <TableRow key={size}>
                    <TableCell align="center">{size}</TableCell>
                    <TableCell align="center">
                      <TextField
                        variant="outlined"
                        size="small"
                        placeholder="Enter"
                        type="number"
                        value={modalInputValues[size] || ''}
                        onChange={(e) =>
                          handleModalInputChange(size, e.target.value)
                        }
                      />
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
            <Table size="small" aria-label="unit specification table">
              <TableHead>
                <TableRow className="spec-modal-table-header-row">
                  <TableCell align="center">Type</TableCell>
                  <TableCell align="center">{quantityHeader}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {['500g', '1kg'].map((unit) => (
                  <TableRow key={unit}>
                    <TableCell align="center">{unit}</TableCell>
                    <TableCell align="center">
                      <TextField
                        variant="outlined"
                        size="small"
                        placeholder="Enter"
                        type="number"
                        value={modalInputValues[unit] || ''}
                        onChange={(e) =>
                          handleModalInputChange(unit, e.target.value)
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );
      case 'Volume':
        return (
          <TableContainer>
            <Table size="small" aria-label="volume specification table">
              <TableHead>
                <TableRow className="spec-modal-table-header-row">
                  <TableCell align="center">Type</TableCell>
                  <TableCell align="center">{quantityHeader}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {['500ml', '1L'].map((volume) => (
                  <TableRow key={volume}>
                    <TableCell align="center">{volume}</TableCell>
                    <TableCell align="center">
                      <TextField
                        variant="outlined"
                        size="small"
                        placeholder="Enter"
                        type="number"
                        value={modalInputValues[volume] || ''}
                        onChange={(e) =>
                          handleModalInputChange(volume, e.target.value)
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );
      default:
        return null;
    }
  };

  const isSendLinkDisabled = items.some(
    (item) => item.specification === '---'
  );

  return (
    <Box className="opradd-spec-screen-wrapper">
      <Paper className="opradd-spec-screen-main-card" elevation={2}>
        <Box className="opradd-spec-screen-top-section">
          <Box className="opradd-spec-screen-header">
            <MuiLink
              component="button"
              onClick={onBack}
              className="opradd-spec-screen-back-link"
            >
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5" className="opradd-spec-screen-page-title">
              Add Specification
            </Typography>
          </Box>
          <Box className="opradd-spec-screen-date-display">
            <Typography variant="body1">Date : {currentDate}</Typography>
          </Box>
        </Box>

        <Box className="opradd-spec-screen-vendor-details">
          <Typography variant="body1" className="opradd-spec-screen-vendor-name">
            Vendor Name : {selectedVendor?.name || 'N/A'}
          </Typography>
          <Typography
            variant="body1"
            className="opradd-spec-screen-vendor-address"
          >
            Address : {selectedVendor?.address || 'N/A'}
          </Typography>
        </Box>

        <Box className="opradd-spec-screen-table-section">
          <Paper elevation={0} className="opradd-spec-screen-inner-table-card">
            <TableContainer>
              <Table
                size="small"
                className="opradd-spec-screen-items-table"
                aria-label="specification table"
              >
                <TableHead>
                  <TableRow className="opradd-spec-screen-table-header-row">
                    <TableCell>S.No</TableCell>
                    <TableCell>Supplied Items</TableCell>
                    <TableCell align="center">Base Price</TableCell>
                    <TableCell align="center">Final Price</TableCell>
                    <TableCell align="center">Warranty</TableCell>
                    <TableCell align="center">
                      Quantity & Specification
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow
                      key={item.id}
                      className="opradd-spec-screen-table-body-row"
                    >
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell align="center">₹{item.basePrice}</TableCell>
                      <TableCell align="center">₹{item.finalPrice}</TableCell>
                      <TableCell align="center">{item.warranty}</TableCell>
                      <TableCell align="center">
                        {item.specification === '---' ? (
                          <Button
                            variant="outlined"
                            size="small"
                            className="opradd-spec-screen-add-btn"
                            endIcon={<Add />}
                            onClick={() =>
                              handleOpenSpecModal(item.specType, item.id)
                            }
                          >
                            Add
                          </Button>
                        ) : (
                          <Box className="oprspec-item-display-box">
                            <Typography
                              variant="body2"
                              className="oprspec-item-text"
                            >
                              {item.specification}
                            </Typography>
                            <MuiLink
                              component="button"
                              onClick={() =>
                                handleOpenSpecModal(item.specType, item.id)
                              }
                              className="oprspec-item-edit-link"
                            >
                              <Edit className="oprspec-item-edit-icon" />
                            </MuiLink>
                          </Box>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>

        <Box className="opradd-spec-screen-footer-section">
          <Button
            variant="contained"
            className="opradd-spec-screen-proceed-btn"
            endIcon={<Link />}
            onClick={() => onSpecsSaved(items)}
            disabled={isSendLinkDisabled}
          >
            Send Link
          </Button>
        </Box>
      </Paper>

      <Modal
        open={specModalOpen}
        onClose={handleCloseSpecModal}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 500 }}
        className="oprspec-modal-wrapper"
      >
        <Fade in={specModalOpen}>
          <Box className="oprspec-modal-container">
            <Button
              onClick={handleCloseSpecModal}
              className="oprspec-modal-close-btn"
            >
              <Close />
            </Button>

            <Typography variant="h6" className="oprspec-modal-title">
              Specification Type : {activeSpecificationType}
            </Typography>

            <Paper
              variant="outlined"
              elevation={0}
              className="oprspec-modal-table-wrapper"
            >
              {renderModalContent()}
            </Paper>

            <Box className="oprspec-modal-footer">
              <Button
                variant="contained"
                endIcon={<Check />}
                onClick={handleSaveSpec}
              >
                Save
              </Button>
            </Box>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
};

export default AddSpecificationOperational;