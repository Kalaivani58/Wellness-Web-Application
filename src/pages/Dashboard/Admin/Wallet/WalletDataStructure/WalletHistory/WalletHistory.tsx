import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  IconButton,
  Typography,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Modal,
  Button,
} from "@mui/material";
import {
  Delete,
  Edit,
  Close,
} from "@mui/icons-material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Dayjs } from "dayjs";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import CustomAlert from "../../../../../../components/Alert/CustomAlert";
import "./WalletHistory.scss";

interface WalletHistoryProps{
  branchId : Number
}

interface Transaction {
  id: number;
  memberName: string;
  triggerType: "Activity" | "Referral";
  name: string;
  pointsAwarded: number;
  pointsRedeemed: number;
  redemptionType: string;
  balancePoints: number;
  status: "Expired" | "Redeemed" | "Pending";
  transactionDate: string;
  expiryDate: string;
}

const mockTransactions: Transaction[] = [
  { id: 1, memberName: "Nithish", triggerType: "Activity", name: "First Class", pointsAwarded: 50, pointsRedeemed: 0, redemptionType: "--", balancePoints: 50, status: "Expired", transactionDate: "21-07-2025", expiryDate: "21-10-2025" },
  { id: 2, memberName: "Kalaivani", triggerType: "Referral", name: "Referred Member", pointsAwarded: 100, pointsRedeemed: 50, redemptionType: "Discount", balancePoints: 50, status: "Redeemed", transactionDate: "19-07-2025", expiryDate: "19-09-2025" },
  { id: 3, memberName: "Mithun", triggerType: "Activity", name: "Milestone Achieved", pointsAwarded: 75, pointsRedeemed: 0, redemptionType: "--", balancePoints: 75, status: "Pending", transactionDate: "18-07-2025", expiryDate: "18-07-2025" },
];

const StatusIndicator: React.FC<{ status: Transaction["status"] }> = ({ status }) => (
  <Box className={`wallet-status-cell status-${status.toLowerCase()}`}>
    <span className="wallet-status-dot"></span>
    <Typography component="span" className="wallet-status-text">{status}</Typography>
  </Box>
);

interface EditModalProps {
  open: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onSave: (transaction: Transaction) => void;
}

const EditTransactionModal: React.FC<EditModalProps> = ({ open, onClose, transaction, onSave }) => {
  const [editedData, setEditedData] = useState<Transaction | null>(transaction);

  useEffect(() => {
    setEditedData(transaction);
  }, [transaction]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (editedData) {
      setEditedData({ ...editedData, [name]: value });
    }
  };

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    const { name, value } = event.target;
    if (editedData) {
      setEditedData({ ...editedData, [name]: value });
    }
  };

  const handleUpdateClick = () => {
    if (editedData) {
      onSave(editedData);
    }
  };

  if (!editedData) return null;

  return (
    <Modal open={open} onClose={onClose}>
      <Box className="modal-container-wallet-edit">
        <Box className="modal-card-wallet-edit">
          <Box className="modal-header-wallet-edit">
            <Typography className="modal-title-wallet-edit">Edit Transaction</Typography>
            <IconButton onClick={onClose} className="close-btn-wallet-edit"><Close /></IconButton>
          </Box>
          <Box className="inner-card-wallet-edit">
            <Box className="form-content-card-wallet">
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Member Name</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Points Awarded</TableCell>
                      <TableCell>Points Redeemed</TableCell>
                      <TableCell>Redemption Type</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <TextField name="memberName" value={editedData.memberName} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="name" value={editedData.name} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="pointsAwarded" type="number" value={editedData.pointsAwarded} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="pointsRedeemed" type="number" value={editedData.pointsRedeemed} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <TextField name="redemptionType" value={editedData.redemptionType} onChange={handleChange} variant="outlined" fullWidth />
                      </TableCell>
                      <TableCell>
                        <FormControl variant="outlined" fullWidth>
                          <Select name="status" value={editedData.status} onChange={handleSelectChange}>
                            <MenuItem value="Redeemed">Redeemed</MenuItem>
                            <MenuItem value="Pending">Pending</MenuItem>
                            <MenuItem value="Expired">Expired</MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
          <Box className="modal-footer-wallet-edit">
            <Button variant="outlined" className="cancel-btn-wallet-edit" onClick={onClose}>Cancel</Button>
            <Button variant="contained" className="save-btn-wallet-edit" onClick={handleUpdateClick}>Update</Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteModalProps> = ({ open, onClose, onConfirm }) => (
  <Modal open={open} onClose={onClose}>
    <Box className="wallet-modal-container-del">
      <Box className="wallet-modal-card-del">
        <Box className="wallet-modal-header-del">
          <Typography className="wallet-modal-title-del">Confirm Deletion</Typography>
          <IconButton onClick={onClose} size="small"><Close /></IconButton>
        </Box>
        <Typography>Are you sure you want to delete this transaction?</Typography>
        <Box className="wallet-modal-footer-del">
          <Button variant="outlined" className="wallet-cancel-btn" onClick={onClose}>Cancel</Button>
          <Button variant="contained" color="error" className="wallet-delete-btn" onClick={onConfirm}>Delete</Button>
        </Box>
      </Box>
    </Box>
  </Modal>
);

const WalletHistory: React.FC<WalletHistoryProps> = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);
  const [triggerType, setTriggerType] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"error" | "warning" | "info" | "success">("success");

  const showAlert = (message: string, severity: "error" | "warning" | "info" | "success") => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setIsAlertVisible(true);
  };

  const handleEditClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setDeleteModalOpen(true);
  };

  const handleSaveTransaction = (updatedTransaction: Transaction) => {
    setTransactions(transactions.map(t => t.id === updatedTransaction.id ? updatedTransaction : t));
    setEditModalOpen(false);
    showAlert("Transaction updated successfully!", "success");
  };

  const handleConfirmDelete = () => {
    if (selectedTransaction) {
      setTransactions(transactions.filter(t => t.id !== selectedTransaction.id));
      setDeleteModalOpen(false);
      showAlert("Transaction deleted successfully!", "success");
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CustomAlert
        message={alertMessage}
        severity={alertSeverity}
        isVisible={isAlertVisible}
        onClose={() => setIsAlertVisible(false)}
      />
      <Box className="wallet-history-card">
        <Box className="wallet-history-header">
          <TextField
            placeholder="Search"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <img src={searchGif} alt="search" className="search-icon-wallet" />
                </InputAdornment>
              ),
              className: "wallet-search-field",
            }}
          />
          <Box className="wallet-filter-controls">
            <DatePicker
              label="Select Date"
              value={dateFilter}
              onChange={(newDate) => setDateFilter(newDate)}
              renderInput={(params) => <TextField {...params} size="small" />}
            />
            <FormControl size="small" className="wallet-filter-dropdown">
              <Select value={triggerType} onChange={(e: SelectChangeEvent) => setTriggerType(e.target.value)} displayEmpty>
                <MenuItem value="">Trigger Type</MenuItem>
                <MenuItem value="Activity">Activity</MenuItem>
                <MenuItem value="Referral">Referral</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" className="wallet-filter-dropdown">
              <Select value={status} onChange={(e: SelectChangeEvent) => setStatus(e.target.value)} displayEmpty>
                <MenuItem value="">Status</MenuItem>
                <MenuItem value="Redeemed">Redeemed</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Expired">Expired</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <TableContainer className="wallet-history-table-container">
          <Table stickyHeader aria-label="transaction history table">
            <TableHead>
              <TableRow>
                <TableCell className="table-cell-center">S.No</TableCell>
                <TableCell>Member Name</TableCell>
                <TableCell className="table-cell-center">Trigger Type</TableCell>
                <TableCell className="table-cell-center">Name</TableCell>
                <TableCell className="table-cell-center points-column">Points Awarded</TableCell>
                <TableCell className="table-cell-center points-column">Points Redeemed</TableCell>
                <TableCell className="table-cell-center points-column">Redemption Type</TableCell>
                <TableCell className="table-cell-center">Balance Points</TableCell>
                <TableCell className="table-cell-center">Status</TableCell>
                <TableCell className="table-cell-center date-column">Date of Transaction</TableCell>
                <TableCell className="table-cell-center date-column">Expiry Date</TableCell>
                <TableCell className="table-cell-center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="table-cell-center">{row.id}</TableCell>
                  <TableCell>
                    <Box className="member-cell">
                      <Avatar className="member-avatar">{row.memberName.charAt(0)}</Avatar>
                      {row.memberName}
                    </Box>
                  </TableCell>
                  <TableCell className="table-cell-center">{row.triggerType}</TableCell>
                  <TableCell className="table-cell-center">{row.name}</TableCell>
                  <TableCell className="table-cell-center points-column">{row.pointsAwarded}</TableCell>
                  <TableCell className="table-cell-center points-column">{row.pointsRedeemed}</TableCell>
                  <TableCell className="table-cell-center points-column">{row.redemptionType}</TableCell>
                  <TableCell className="table-cell-center">{row.balancePoints}</TableCell>
                  <TableCell className="table-cell-center">
                    <StatusIndicator status={row.status} />
                  </TableCell>
                  <TableCell className="table-cell-center date-column">{row.transactionDate}</TableCell>
                  <TableCell className="table-cell-center date-column">{row.expiryDate}</TableCell>
                  <TableCell className="table-cell-center">
                    <Box className="action-cell">
                      <IconButton size="small" onClick={() => handleEditClick(row)}>
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDeleteClick(row)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <EditTransactionModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        transaction={selectedTransaction}
        onSave={handleSaveTransaction}
      />
      <DeleteConfirmationModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </LocalizationProvider>
  );
};

export default WalletHistory;