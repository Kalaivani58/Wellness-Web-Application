import React, { useState } from 'react';
import { Box, Typography, TextField, Button, InputAdornment, Paper, Link as MuiLink, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Checkbox } from '@mui/material';
import { Search, ArrowBack, ArrowForward } from '@mui/icons-material';
import './SelectProductsOperational.scss';

const productItems = [
  { id: 1, name: 'Shaker Bottle', basePrice: 110, finalPrice: 100, contact: 'Arjun Mehta', phone: '+91-9876543210', mail: 'fitbrand@xyz.com', vendorName: 'FitBrand Co.', address: 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka', quantity: 100, warranty: 'yes' },
  { id: 2, name: 'Gym T-Shirt', basePrice: 110, finalPrice: 100, contact: 'Arjun Mehta', phone: '+91-9876543210', mail: 'fitbrand@xyz.com', vendorName: 'FitBrand Co.', address: 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka', quantity: 50, warranty: 'no' },
  { id: 3, name: 'Protein Powder', basePrice: 110, finalPrice: 100, contact: 'Arjun Mehta', phone: '+91-9876543210', mail: 'fitbrand@xyz.com', vendorName: 'FitBrand Co.', address: 'No. 45 MG Road, Indiranagar, Bengaluru – 560038, Karnataka', quantity: 70, warranty: 'yes' },
];

interface SelectProductsOperationalProps {
  onBack: () => void;
  onNext: (selectedIds: number[], vendorDetails: { name: string, address: string } | null) => void;
  selectedVendor: { name: string, address: string } | null;
}

const SelectProductsOperational: React.FC<SelectProductsOperationalProps> = ({ onBack, onNext, selectedVendor }) => {
  const [selected, setSelected] = useState<number[]>([]);

  const handleClick = (id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: number[] = [];
    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);
  };

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const handleNextClick = () => {
    let vendorDetails = null;
    if (selected.length > 0) {
      vendorDetails = selectedVendor || { name: productItems[0].vendorName, address: productItems[0].address };
    }
    onNext(selected, vendorDetails);
  };

  return (
    <Box className="selopr-promo-select-products-wrapper">
      <Paper className="selopr-promo-select-products-container" elevation={2}>
        <Box className="selopr-promo-select-products-header">
          <Box className="selopr-promo-header-left">
            <MuiLink component="button" onClick={onBack} className="selopr-promo-back-link-select">
              <ArrowBack />
            </MuiLink>
            <Typography variant="h5">Select Products - Items</Typography>
          </Box>
        </Box>

        <Box className="selopr-promo-vendor-details">
          <Typography variant="body1">
            <strong>Vendor Name:</strong> {selectedVendor?.name || productItems[0].vendorName}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            <strong>Address:</strong> {selectedVendor?.address || productItems[0].address}
          </Typography>
        </Box>

        <Box className="selopr-promo-search-container">
          <TextField className="selopr-promo-search-input" variant="outlined" size="small" placeholder="Search" InputProps={{ startAdornment: (<InputAdornment position="start"><Search /></InputAdornment>), }} fullWidth />
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox" />
                <TableCell>S.No</TableCell>
                <TableCell>Supplied Items</TableCell>
                <TableCell>Base Price</TableCell>
                <TableCell>Final Price</TableCell>
                <TableCell>Warranty</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productItems.map((row, index) => {
                const isItemSelected = isSelected(row.id);
                return (
                  <TableRow key={row.id} onClick={() => handleClick(row.id)} role="checkbox" aria-checked={isItemSelected} tabIndex={-1}>
                    <TableCell padding="checkbox"><Checkbox className="selopr-promo-checkbox" checked={isItemSelected} /></TableCell>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>₹{row.basePrice}</TableCell>
                    <TableCell>₹{row.finalPrice}</TableCell>
                    <TableCell>{row.warranty}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <Box className="selopr-promo-select-products-footer">
          <Button variant="contained" endIcon={<ArrowForward />} onClick={handleNextClick} disabled={selected.length === 0}>Next</Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default SelectProductsOperational;